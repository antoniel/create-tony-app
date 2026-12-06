import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'nsh/base'
import { Label } from './controls'

export function TablePreview() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Label>Project</Label>
          </TableHead>
          <TableHead>
            <Label>Status</Label>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[
          ['Studio', 'Active'],
          ['Catalog', 'Draft'],
        ].map(([project, status]) => (
          <TableRow>
            <TableCell>
              <Label>{project}</Label>
            </TableCell>
            <TableCell>
              <Label>{status}</Label>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
