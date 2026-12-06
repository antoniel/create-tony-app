import { View } from 'nsh'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from 'nsh/base'
import { Label, row, field } from './controls'

export function CarouselPreview() {
  return (
    <Carousel looping>
      <CarouselContent style={{ height: 44 }}>
        {['Draft', 'Review', 'Published'].map((title) => (
          <CarouselItem style={field()}>
            <Label>{title}</Label>
          </CarouselItem>
        ))}
      </CarouselContent>
      <View style={row}>
        <CarouselPrevious style={field()}>
          <Label>Previous</Label>
        </CarouselPrevious>
        <CarouselNext style={field()}>
          <Label>Next</Label>
        </CarouselNext>
      </View>
    </Carousel>
  )
}
