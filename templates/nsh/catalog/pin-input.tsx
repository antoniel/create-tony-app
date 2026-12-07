import { OtpInput } from 'nsh/base'
import { field } from './controls'

export function PinInputPreview() {
  return (
    <OtpInput
      length={4}
      accessibilityLabel="Verification code"
      groupStyle={{ flexDirection: 'row', gap: 8 }}
      cellStyle={{ ...field(), width: 44, height: 48, textAlign: 'center' }}
    />
  )
}
