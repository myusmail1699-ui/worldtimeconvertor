import { createFileRoute } from '@tanstack/react-router'
import TimeConverterApp from '../components/TimeConverter'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return <TimeConverterApp />
}
