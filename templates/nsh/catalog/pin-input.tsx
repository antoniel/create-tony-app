import { OtpInput } from 'nsh/base'
import { field } from './controls'

export function PinInputPreview() {
  return (
    <OtpInput
      length={4}
      accessibilityLabel="Verification code"
      cellStyle={{ ...field(), width: 34, height: 36 }}
    />
  )
}
