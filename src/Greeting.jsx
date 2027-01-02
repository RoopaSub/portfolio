import { useRef, useState } from 'react';
import { Button, ButtonLink, Dialog } from '@ananthvk/ui';
import { DownloadSimpleIcon as DownloadSimple, PlayIcon as Play, ShareNetworkIcon as ShareNetwork } from '@phosphor-icons/react/ssr';

// Shows the video or picture in /greeting, if there is one. See greeting/README.md.
const files = import.meta.glob('/greeting/*.{mp4,MP4,jpg,JPG,jpeg,JPEG,png,PNG,webp}', { eager: true, query: '?url', import: 'default' });
const [path, asset] = Object.entries(files)[0] ?? [];
const url = `${asset}?v=2`; // v=2 steps past a bad copy the CDN stored under the plain address
const file = path?.split('/').pop() ?? '', title = file.replace(/\.\w+$/, ''), video = /\.mp4$/i.test(file);

export function Greeting() {
  const [canShare, setCanShare] = useState(false);
  const ready = useRef(null);
  if (!path) return null;

  // On phones, Share opens WhatsApp, Instagram and the rest with the file attached.
  async function prepare(open) {
    if (!open || ready.current || !navigator.canShare) return;
    try {
      const blob = await (await fetch(url)).blob(), data = { files: [new File([blob], file, { type: blob.type })] };
      if (navigator.canShare(data)) { ready.current = data; setCanShare(true); }
    } catch { /* Download still works. */ }
  }
  return (
    <Dialog
      title={title} onOpenChange={prepare}
      trigger={<Button kind="main" className="greeting" icon={video ? <Play weight="fill" /> : undefined}>{title}</Button>}
      buttons={<>
        <ButtonLink href={url} download={file} icon={<DownloadSimple weight="bold" />}>Download</ButtonLink>
        {canShare && <Button kind="main" icon={<ShareNetwork weight="bold" />} onClick={() => navigator.share(ready.current).catch(() => {})}>Share</Button>}
      </>}
    >
      {video ? <video className="greeting-media" src={url} controls autoPlay playsInline /> : <img className="greeting-media" src={url} alt={title} />}
    </Dialog>
  );
}
