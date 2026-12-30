import {
  availableSystems,
  platforms,
  systems,
  type System,
} from './release.ts';

export const languages = ['en', 'es'] as const;
export type Lang = (typeof languages)[number];
export const pathFor = (lang: Lang, slug = '') =>
  `${lang === 'es' ? '/es/' : '/'}${slug ? `${slug}/` : ''}`;

export function guides(lang: Lang) {
  const es = lang === 'es';
  return [
    {
      slug: 'install-on-ubuntu',
      title: es ? 'Instalar Toa en Ubuntu' : 'Install Toa on Ubuntu',
      description: es
        ? 'Elige el paquete DEB para tu procesador, verifica la descarga e instala Toa en Ubuntu.'
        : 'Choose the right DEB for your processor, verify your download and install Toa on Ubuntu.',
      steps: es
        ? [
            [
              'Comprueba el procesador',
              'Ejecuta uname -m en la terminal. Para x86_64 elige Intel / AMD (amd64). Para aarch64 elige ARM64.',
            ],
            [
              'Descarga el archivo DEB',
              'En Descargas para Linux, selecciona tu procesador y el enlace Ubuntu. Guarda SHA256SUMS en la misma carpeta y sigue las instrucciones de verificación.',
            ],
            [
              'Abre el instalador',
              'Haz doble clic en el archivo .deb, selecciona Instalar y confirma con tu contraseña. Si se abre el gestor de archivos comprimidos, usa Abrir con y elige el instalador de aplicaciones.',
            ],
            [
              'Añade tu música',
              'Abre Toa desde las aplicaciones y selecciona la carpeta donde guardas tus canciones. Toa lee los archivos sin moverlos.',
            ],
          ]
        : [
            [
              'Check your processor',
              'Run uname -m in a terminal. For x86_64, choose Intel / AMD (amd64). For aarch64, choose ARM64.',
            ],
            [
              'Download the DEB',
              'Under Linux downloads, select your processor and choose Ubuntu. Save SHA256SUMS in the same folder and follow the verification steps.',
            ],
            [
              'Run the installer',
              'Double-click the .deb, choose Install and confirm with your password. If an archive manager opens, use Open With to select the software installer.',
            ],
            [
              'Add your music',
              'Launch Toa from Applications and select your music folder. Toa reads the files where they are.',
            ],
          ],
    },
    {
      slug: 'install-on-fedora',
      title: es ? 'Instalar Toa en Fedora' : 'Install Toa on Fedora',
      description: es
        ? 'Descarga el RPM para Fedora e instala Toa con la tienda de software o DNF.'
        : 'Download the Fedora RPM and install Toa with your software center or DNF.',
      steps: es
        ? [
            [
              'Elige el RPM',
              'Ejecuta uname -m. El sufijo del archivo RPM debe coincidir con el resultado: x86_64 para Intel o AMD, aarch64 para ARM64.',
            ],
            [
              'Verifica el paquete',
              'Guarda SHA256SUMS y el RPM en la misma carpeta. Comprueba el archivo con las instrucciones de la página de Linux antes de instalarlo.',
            ],
            [
              'Instala con Software o DNF',
              'Abre el RPM con Software y pulsa Instalar. También puedes abrir una terminal en esa carpeta y ejecutar sudo dnf install ./archivo.rpm, sustituyendo archivo.rpm por el nombre exacto. Revisa las dependencias antes de confirmar.',
            ],
            [
              'Si usas Fedora Atomic',
              'Para probar Toa sin instalar un RPM en el sistema base, descarga la AppImage, dale permiso de ejecución y ábrela.',
            ],
          ]
        : [
            [
              'Choose the RPM',
              'Run uname -m. Match the end of the RPM filename to the output: x86_64 for Intel or AMD, aarch64 for ARM64.',
            ],
            [
              'Verify the package',
              'Save SHA256SUMS alongside the RPM. Follow the verification instructions on the Linux page before installing.',
            ],
            [
              'Install with Software or DNF',
              'Open the RPM in Software and select Install. Or open a terminal in the same folder and run sudo dnf install ./filename.rpm, replacing filename.rpm with the exact name. Review the dependencies before confirming.',
            ],
            [
              'Using Fedora Atomic?',
              'To try Toa without layering an RPM onto the base system, download the AppImage, allow it to run as a program and open it.',
            ],
          ],
    },
    {
      slug: 'install-on-arch-linux',
      title: es ? 'Instalar Toa en Arch Linux' : 'Install Toa on Arch Linux',
      description: es
        ? 'Identifica el paquete de Toa en el AUR e instálalo con yay, paru o makepkg.'
        : 'Find the right Toa package in the AUR and install it with yay, paru or makepkg.',
      steps: es
        ? [
            [
              'Busca toa-player-bin',
              'El paquete del AUR usa los binarios de Toa para x86_64 y aarch64. El paquete toa pertenece a otro reproductor. Ambos usan /usr/bin/toa y no se pueden instalar juntos.',
            ],
            [
              'Con un asistente del AUR',
              'Revisa el PKGBUILD y las fuentes. Si usas yay, ejecuta yay -S toa-player-bin. Si usas paru, ejecuta paru -S toa-player-bin.',
            ],
            [
              'Para instalarlo a mano',
              'Instala git y base-devel. Como usuario normal, ejecuta git clone https://aur.archlinux.org/toa-player-bin.git y entra en la carpeta con cd toa-player-bin. Lee el PKGBUILD antes de ejecutar makepkg -si.',
            ],
          ]
        : [
            [
              'Look for toa-player-bin',
              'This AUR package uses Toa release binaries for x86_64 and aarch64. The package named toa belongs to a different player. Both use /usr/bin/toa and cannot be installed together.',
            ],
            [
              'With an AUR helper',
              'Review the PKGBUILD and sources. For yay, run yay -S toa-player-bin. For paru, run paru -S toa-player-bin.',
            ],
            [
              'To install manually',
              'Install git and base-devel. As a regular user, run git clone https://aur.archlinux.org/toa-player-bin.git and enter the folder with cd toa-player-bin. Read the PKGBUILD before running makepkg -si.',
            ],
          ],
    },
    {
      slug: 'play-flac-files',
      title: es ? 'Reproducir archivos FLAC' : 'Play FLAC files with Toa',
      description: es
        ? 'Escucha tus álbumes FLAC sin convertirlos y reproduce conciertos sin pausas entre pistas.'
        : 'Listen to FLAC albums without converting your files and play live sets without gaps between tracks.',
      steps: es
        ? [
            [
              'Abre un álbum',
              'Después de la configuración inicial, arrastra un archivo FLAC o una carpeta a Toa. También puedes abrir un archivo con Ctrl+O o Comando+O en Mac.',
            ],
            [
              'Guarda la carpeta en la biblioteca',
              'En Settings → Sources → Add folder, selecciona la carpeta. Toa detecta archivos nuevos o modificados. Si faltan canciones, usa Rescan.',
            ],
            [
              'Escucha el álbum en orden',
              'Abre el álbum y reproduce la primera pista. En Settings → Playback, desactiva Crossfade para escuchar las transiciones originales. Se conserva el silencio de la grabación.',
            ],
            [
              'Si faltan las etiquetas',
              'En Library → Folders puedes encontrar canciones por nombre de archivo aunque no tengan título o artista.',
            ],
          ]
        : [
            [
              'Open an album',
              'After initial setup, drop a FLAC file or a folder onto Toa. You can also open a file with Ctrl+O or Command+O on Mac.',
            ],
            [
              'Keep the folder in your library',
              'Choose Settings → Sources → Add folder. Toa watches for new and changed files. If tracks are missing, select Rescan.',
            ],
            [
              'Listen in album order',
              'Open an album and play the first track. In Settings → Playback, leave Crossfade off for gapless transitions. Silence recorded in the tracks is preserved.',
            ],
            [
              'Missing tags?',
              'Open Library → Folders to find songs by filename even when the title or artist is missing.',
            ],
          ],
    },
    {
      slug: 'offline-podcast-player',
      title: es
        ? 'Escuchar pódcasts sin conexión'
        : 'Listen to podcasts offline',
      description: es
        ? 'Suscríbete a un canal, descarga episodios antes de viajar y continúa donde lo dejaste.'
        : 'Subscribe to a feed, download episodes before a trip and pick up where you left off in Toa.',
      steps: es
        ? [
            [
              'Añade un pódcast',
              'Con conexión a internet, abre Podcasts → Add podcast. Busca en iTunes o pega la URL HTTPS del canal y pulsa Subscribe.',
            ],
            [
              'Desbloquea el llavero',
              'Toa protege los enlaces de suscripción con el llavero del sistema. En Linux necesitas un servicio compatible con Secret Service.',
            ],
            [
              'Descarga el episodio',
              'Pulsa Download y espera a que termine antes de desconectarte. Abre el episodio desde Podcasts para que Toa recuerde dónde te quedaste.',
            ],
            [
              'Controla las conexiones',
              'Activa Settings → General → Offline mode para pausar las solicitudes de red. Si solo quieres controlar las actualizaciones del canal, selecciona Manual en Settings → Podcasts → Check for new episodes.',
            ],
          ]
        : [
            [
              'Add a podcast',
              'While online, open Podcasts → Add podcast. Search iTunes or paste the HTTPS feed URL, then select Subscribe.',
            ],
            [
              'Unlock your keyring',
              'Toa uses your system keyring to protect subscription links. On Linux you need a keyring that supports Secret Service.',
            ],
            [
              'Save an episode',
              'Choose Download and wait for it to finish before going offline. Play the episode from Podcasts so Toa remembers your position.',
            ],
            [
              'Control network access',
              'Turn on Settings → General → Offline mode to pause network requests. To control feed updates alone, choose Manual under Settings → Podcasts → Check for new episodes.',
            ],
          ],
    },
  ];
}

export function pages(lang: Lang) {
  const es = lang === 'es';
  const descriptions: Record<System, string> = es
    ? {
        linux:
          'Elige DEB para Ubuntu, RPM para Fedora, AppImage o el AUR de Arch Linux. Hay paquetes para Intel, AMD y ARM64.',
        windows:
          'Consulta los instaladores y archivos ZIP para Windows x64 y ARM64, cómo verificarlos y las opciones de WinGet y Scoop.',
        macos:
          'Consulta la disponibilidad del DMG de Toa para Mac con chip de Apple y aprende a instalarlo con Homebrew.',
      }
    : {
        linux:
          'Choose a DEB for Ubuntu, an RPM for Fedora, AppImage or the Arch Linux AUR. Packages for Intel, AMD and ARM64.',
        windows:
          'Check installer and ZIP availability for Windows x64 and ARM64, verify downloads and find WinGet and Scoop options.',
        macos:
          'Check the Toa disk image for Macs with Apple silicon and learn how to install the player with Homebrew.',
      };
  return [
    {
      slug: '',
      title: es
        ? 'Toa — Reproductor de música y pódcasts de código abierto'
        : 'Toa — Free, Open-Source Music & Podcast Player',
      description: es
        ? 'Escucha música local y pódcasts sin conexión con Toa. Disfruta de álbumes sin pausas, letras sincronizadas y listas de reproducción, sin cuenta ni anuncios.'
        : 'Play local music and podcasts offline with Toa, a free, open-source desktop player. Enjoy gapless albums, synced lyrics and playlists without ads or an account.',
    },
    ...platforms.map((os) => ({
      slug: os,
      title: es ? `Toa para ${systems[os]}` : `Toa for ${systems[os]}`,
      description: availableSystems.has(os)
        ? descriptions[os]
        : es
          ? `La descarga de Toa para ${systems[os]} aún no está disponible. Consulta los requisitos y los métodos de instalación previstos.`
          : `Toa for ${systems[os]} isn't available for download yet. Check system requirements and planned installation options.`,
    })),
    {
      slug: 'guides',
      title: es ? 'Guías de Toa' : 'Toa guides',
      description: es
        ? 'Instala Toa en Linux, añade álbumes FLAC y descarga tus pódcasts favoritos.'
        : 'Install the player on Linux, add FLAC albums and download your favorite podcasts.',
    },
    ...guides(lang).map(({ slug, title, description }) => ({
      slug: `guides/${slug}`,
      title,
      description,
    })),
    {
      slug: 'shortcuts',
      title: es ? 'Atajos de teclado de Toa' : 'Toa keyboard shortcuts',
      description: es
        ? 'Controla la reproducción, abre archivos y recorre tu biblioteca con el teclado. Los atajos de reproducción funcionan fuera de los campos de texto.'
        : 'Control playback, open files and navigate your library with the keyboard. Playback shortcuts work outside text fields.',
    },
    {
      slug: 'press',
      title: es ? 'Kit de prensa de Toa' : 'Toa press kit',
      description: es
        ? 'Descarga los logotipos oficiales, capturas de pantalla y una descripción de Toa para artículos y reseñas.'
        : 'Download official logos, app screenshots and a description of Toa for articles and reviews.',
    },
    {
      slug: 'changelog',
      title: es ? 'Novedades de Toa' : 'Toa changelog',
      description: es
        ? 'Versiones publicadas de Toa, notas de cada lanzamiento y enlaces a los paquetes originales.'
        : 'Published versions of Toa, release notes and original download packages.',
    },
    {
      slug: 'terms',
      title: es ? 'Términos de uso de Toa' : 'Toa terms of use',
      description: es
        ? 'Estos términos se aplican al sitio web de Toa y a su demo. La licencia GNU GPL v3 rige el uso, la modificación y la distribución del reproductor de escritorio.'
        : 'These terms cover the Toa website and its demo. The GNU GPL v3 governs how you can use, modify and distribute the desktop player.',
    },
    {
      slug: 'privacy',
      title: es ? 'Política de privacidad de Toa' : 'Toa privacy policy',
      description: es
        ? 'Qué datos recibe el sitio web, qué guarda el reproductor en tu equipo y cómo controlar lo que compartes con otros servicios.'
        : 'What the website receives, what the player stores on your computer and how to control what you share with other services.',
    },
  ];
}
export type Page = ReturnType<typeof pages>[number];
export const socialPath = (lang: Lang, slug: string) =>
  `/social/${lang}-${slug.replace('/', '-') || 'home'}.jpg`;
