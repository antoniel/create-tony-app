import { Text, View } from 'nsh'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from 'nsh/base'
import { Label, row, panel, pill, pillStates, pillText } from './controls'

export function CarouselPreview() {
  return (
    <Carousel looping>
      <CarouselContent style={{ height: 56 }}>
        {['Draft', 'Review', 'Published'].map((title) => (
          <CarouselItem style={panel()}>
            <Label>{title}</Label>
          </CarouselItem>
        ))}
      </CarouselContent>
      <View style={row}>
        <CarouselPrevious style={pill()} {...pillStates()}>
          <Text style={pillText()}>Previous</Text>
        </CarouselPrevious>
        <CarouselNext style={pill()} {...pillStates()}>
          <Text style={pillText()}>Next</Text>
        </CarouselNext>
      </View>
    </Carousel>
  )
}
