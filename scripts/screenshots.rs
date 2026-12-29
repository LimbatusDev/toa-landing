// Run as a Cargo example in toa-player. Use the real desktop views with a fixed
// library so captures never depend on a person's music, accounts or preferences.
use i_slint_backend_testing::{TestingBackend, TestingBackendOptions, mock_elapsed_time};
use slint::{ComponentHandle, Image, LogicalSize, platform::WindowEvent};
use std::{path::Path, time::Duration};
use toa_core::domain::{EQ_FREQUENCIES_HZ, Equalizer};

slint::include_modules!();

fn capture(ui: &AppWindow, name: &str, size: LogicalSize) {
    // The testing backend assumes 1x in set_size. Provide both the physical
    // buffer dimensions and the logical desktop size for a 2x screenshot.
    ui.window().set_size(size.to_physical(2.));
    ui.window().dispatch_event(WindowEvent::Resized { size });
    // Let Slint lay out lists and finish the entrance animation before capture.
    ui.window().take_snapshot().unwrap();
    mock_elapsed_time(Duration::from_secs(1));
    slint::platform::update_timers_and_animations();
    let frame = ui.window().take_snapshot().unwrap();
    image::save_buffer(
        format!("{name}.png"),
        frame.as_bytes(),
        frame.width(),
        frame.height(),
        image::ColorType::Rgba8,
    )
    .unwrap();
}

fn main() {
    slint::platform::set_platform(Box::new(TestingBackend::new(TestingBackendOptions {
        mock_time: true,
        threading: false,
        renderer_name: Some("software".into()),
    })))
    .unwrap();
    let ui = AppWindow::new().unwrap();
    ui.window()
        .dispatch_event(WindowEvent::ScaleFactorChanged { scale_factor: 2. });
    ui.global::<Theme>().set_mode(ThemeMode::Ink);
    let nav = ui.global::<Nav>();
    nav.set_onboarding_step(-1);
    let music = ui.global::<Music>();
    let settings = ui.global::<Settings>();
    settings.set_supports_equalizer(true);
    settings.set_supports_spectrum(true);
    let albums = [
        ("Malecón", "Elio Cruz", "By the Water", "3:52"),
        ("Blue Hours", "Luna Sol", "In the Blue", "4:18"),
        ("Resonance", "Canto Sur", "Dancing in the Dark", "3:25"),
        ("Sierra", "Monte Claro", "Into the Hills", "4:06"),
    ];
    let covers = [0, 1, 2, 3]
        .map(|i| Image::load_from_path(Path::new(&format!("covers/{i}.webp"))).unwrap());
    music.set_albums(
        albums
            .map(|(album, artist, title, duration)| Album {
                title: album.into(),
                artist: artist.into(),
                tracks: [TrackInfo {
                    title: title.into(),
                    artist: artist.into(),
                    duration: duration.into(),
                    ..Default::default()
                }]
                .into(),
                ..Default::default()
            })
            .into(),
    );
    music.set_artwork(covers.clone().into());
    music.set_cover(covers[0].clone());
    music.set_has_track(true);
    music.set_has_queue(true);
    music.set_playing(true);
    music.set_seekable(true);
    music.set_liked(true);
    music.set_progress(0.37);
    music.set_up_next([1, 2, 3].map(|album| SongRef { album, track: 0 }).into());
    ui.set_track(albums[0].2.into());
    ui.set_elapsed("1:26".into());
    ui.set_volume(0.75);
    nav.set_player_open(true);
    ui.show().unwrap();
    let desktop = LogicalSize::new(1090., 829.);
    capture(&ui, "now-playing", desktop);

    nav.invoke_go(Screen::Settings);
    nav.set_settings_tab(SettingsTab::Equalizer);
    settings.set_eq_enabled(true);
    settings.set_eq_frequencies(EQ_FREQUENCIES_HZ.into());
    settings.set_eq_max_gain(Equalizer::MAX_GAIN_DB);
    use EqPreset::*;
    settings.set_eq_presets([Flat, Bass, Vocals, Acoustic, Electronic, LateNight].into());
    settings.set_eq_preset(4);
    settings.set_eq_bands([5, 4, 1, 0, -2, 2, 1, 2, 4, 5].into());
    capture(&ui, "equalizer", desktop);

    nav.invoke_go(Screen::Podcasts);
    let podcasts = ui.global::<PodcastState>();
    podcasts.set_podcasts(
        albums
            .map(|(title, author, ..)| PodcastInfo {
                title: title.into(),
                author: author.into(),
                episode_count: 6,
                unplayed_count: 3,
                ..Default::default()
            })
            .into(),
    );
    podcasts.set_podcast_covers(covers.into());
    podcasts.set_selected_index(1);
    let episodes = [
        ("Recording the tide", "Oct 18", "27:12"),
        ("A city before sunrise", "Oct 11", "36:42"),
        ("The sound of a lighthouse", "Oct 4", "24:38"),
        ("Notes from the harbor", "Sep 27", "41:16"),
        ("Inside a seashell", "Sep 20", "18:30"),
        ("A walk along the shore", "Sep 13", "32:45"),
    ];
    podcasts.set_episodes(
        episodes
            .iter()
            .enumerate()
            .map(|(i, &(title, date, duration))| EpisodeInfo {
                title: title.into(),
                published: date.into(),
                duration: duration.into(),
                played: i >= 3,
                downloaded: i >= 2,
                downloading: i == 1,
                download_percent: "65%".into(),
                download_progress: 0.65,
                ..Default::default()
            })
            .collect::<Vec<_>>()
            .as_slice()
            .into(),
    );
    capture(&ui, "podcasts", desktop);

    music.set_compact(true);
    capture(&ui, "mini-player", LogicalSize::new(480., 128.));
}
