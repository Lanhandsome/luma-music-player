use std::{fs, path::Path};

use base64::{engine::general_purpose::STANDARD, Engine as _};
use lofty::{
    picture::{Picture, PictureType},
    prelude::{Accessor, AudioFile, TaggedFileExt},
    probe::Probe,
};
use serde::Serialize;

pub const SUPPORTED_EXTENSIONS: &[&str] = &["mp3", "flac", "wav", "m4a", "aac", "ogg"];

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AudioMetadata {
    pub title: Option<String>,
    pub artist: Option<String>,
    pub album: Option<String>,
    pub duration: Option<f64>,
    pub cover_data_url: Option<String>,
    pub extension: String,
    pub file_size: u64,
    pub parse_error: Option<String>,
}

#[tauri::command]
pub fn parse_audio_metadata(file_path: String) -> Result<AudioMetadata, String> {
    let path = Path::new(&file_path);
    parse_audio_metadata_for_path(path)
}

pub fn parse_audio_metadata_for_path(path: &Path) -> Result<AudioMetadata, String> {
    let extension = normalized_extension(path)?;

    if !SUPPORTED_EXTENSIONS.contains(&extension.as_str()) {
        return Err(format!("Unsupported audio format: .{extension}"));
    }

    let file_size = fs::metadata(path)
        .map_err(|error| format!("Unable to read file metadata: {error}"))?
        .len();

    let probe = match Probe::open(path) {
        Ok(probe) => probe,
        Err(error) => return Ok(parse_error_metadata(extension, file_size, error)),
    };
    let probe = match probe.guess_file_type() {
        Ok(probe) => probe,
        Err(error) => return Ok(parse_error_metadata(extension, file_size, error)),
    };
    let tagged_file = match probe.read() {
        Ok(tagged_file) => tagged_file,
        Err(error) => return Ok(parse_error_metadata(extension, file_size, error)),
    };

    let tag = tagged_file
        .primary_tag()
        .or_else(|| tagged_file.first_tag());
    let duration = tagged_file.properties().duration().as_secs_f64();

    let title = tag.and_then(|tag| clean_text(tag.title()));
    let artist = tag.and_then(|tag| clean_text(tag.artist()));
    let album = tag.and_then(|tag| clean_text(tag.album()));
    let cover_data_url = find_cover_picture(&tagged_file).and_then(picture_to_data_url);

    Ok(AudioMetadata {
        title,
        artist,
        album,
        duration: if duration > 0.0 { Some(duration) } else { None },
        cover_data_url,
        extension,
        file_size,
        parse_error: None,
    })
}

fn normalized_extension(path: &Path) -> Result<String, String> {
    path.extension()
        .and_then(|extension| extension.to_str())
        .map(|extension| extension.to_ascii_lowercase())
        .ok_or_else(|| "Audio file has no extension".to_string())
}

fn parse_error_metadata(
    extension: String,
    file_size: u64,
    error: impl std::fmt::Display,
) -> AudioMetadata {
    AudioMetadata {
        title: None,
        artist: None,
        album: None,
        duration: None,
        cover_data_url: None,
        extension,
        file_size,
        parse_error: Some(format!("Unable to parse audio metadata: {error}")),
    }
}

pub fn is_supported_audio_path(path: &Path) -> bool {
    normalized_extension(path)
        .map(|extension| SUPPORTED_EXTENSIONS.contains(&extension.as_str()))
        .unwrap_or(false)
}

fn clean_text(value: Option<std::borrow::Cow<'_, str>>) -> Option<String> {
    value
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
}

fn find_cover_picture<'a>(tagged_file: &'a lofty::file::TaggedFile) -> Option<&'a Picture> {
    let mut first_picture = None;

    for tag in tagged_file.tags() {
        for picture in tag.pictures() {
            if first_picture.is_none() {
                first_picture = Some(picture);
            }

            if picture.pic_type() == PictureType::CoverFront {
                return Some(picture);
            }
        }
    }

    first_picture
}

fn picture_to_data_url(picture: &Picture) -> Option<String> {
    let data = picture.data();
    let mime_type = detect_image_mime_type(data)?;
    Some(format!("data:{mime_type};base64,{}", STANDARD.encode(data)))
}

fn detect_image_mime_type(data: &[u8]) -> Option<&'static str> {
    if data.starts_with(&[0xFF, 0xD8, 0xFF]) {
        return Some("image/jpeg");
    }

    if data.starts_with(b"\x89PNG\r\n\x1A\n") {
        return Some("image/png");
    }

    if data.starts_with(b"GIF87a") || data.starts_with(b"GIF89a") {
        return Some("image/gif");
    }

    if data.starts_with(b"RIFF") && data.get(8..12) == Some(b"WEBP") {
        return Some("image/webp");
    }

    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_existing_mp3_basics() {
        let file_path = Path::new(env!("CARGO_MANIFEST_DIR")).join("../mp3/21爱.mp3");

        let metadata = parse_audio_metadata(file_path.to_string_lossy().into_owned())
            .expect("metadata command should parse repository mp3");

        assert_eq!(metadata.extension, "mp3");
        assert!(metadata.file_size > 0);
        assert!(metadata.duration.unwrap_or_default() > 0.0);
    }

    #[test]
    fn returns_parse_error_for_damaged_supported_file() {
        let file_path = std::env::temp_dir().join("luma-broken-audio.mp3");
        std::fs::write(&file_path, b"not a valid mp3").expect("should write temp file");

        let metadata = parse_audio_metadata(file_path.to_string_lossy().into_owned())
            .expect("damaged supported files should return fallback metadata");

        assert_eq!(metadata.extension, "mp3");
        assert!(metadata.file_size > 0);
        assert!(metadata.parse_error.is_some());

        let _ = std::fs::remove_file(file_path);
    }
}
