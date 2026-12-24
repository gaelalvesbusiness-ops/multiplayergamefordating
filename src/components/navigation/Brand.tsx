import { Link } from 'react-router'
import logo from '@/assets/logo.svg'
import { APP_NAME } from '@/lib/app'
import { paths } from '@/routes/paths'

const [first, ...words] = APP_NAME.split(' ')
const rest = words.join(' ')

export function Brand() {
  return (
    <Link
      to={paths.home}
      aria-label={APP_NAME}
      className="group inline-flex min-h-11 items-center gap-2.5 rounded-control"
    >
      <img src={logo} alt="" className="size-10 rounded-[0.7rem] shadow-glow" />
      {/* The name is long, so it's set on two lines: "Multiplayergame", then "for dating". */}
      <span aria-hidden className="flex flex-col leading-none">
        {/* A little smaller on the narrowest phones, to leave room for the language menu. */}
        <span className="font-display text-[1.0625rem] font-semibold tracking-tight text-white min-[22.5rem]:text-xl">
          {first}
        </span>{' '}
        {/* The space keeps the words apart in the page's text, as the label has them. */}
        <span className="font-romance text-[0.9375rem] font-medium text-champagne italic">
          {rest}
        </span>
      </span>
    </Link>
  )
}
