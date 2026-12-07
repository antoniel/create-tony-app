import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'nsh/base'
import { Brand } from '../tokens'
import { Label } from './controls'

const rows = [
  ['Studio', 'Active'],
  ['Catalog', 'Draft'],
]

export function TablePreview() {
  return (
    <Table>
      <TableHeader>
        <TableRow style={line()}>
          {['Project', 'Status'].map((title) => (
            <TableHead style={cell}>
              <Label tone="quiet">{title}</Label>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((values) => (
          <TableRow style={line()}>
            {values.map((value) => (
              <TableCell style={cell}>
                <Label>{value}</Label>
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

const cell = { flex: 1, paddingVertical: 10 } as const

function line() {
  return { flexDirection: 'row', borderBottomWidth: 1, borderColor: Brand().divider } as const
}
