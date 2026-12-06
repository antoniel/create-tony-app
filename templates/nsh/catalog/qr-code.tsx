import code from './nsh-qr.svg'
import { Image } from 'nsh'

export function QrCodePreview() {
  return (
    <Image accessibilityLabel="QR code for nsh.dev" src={code} style={{ width: 96, height: 96 }} />
  )
}
