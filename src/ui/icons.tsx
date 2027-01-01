import type { ReactNode, SVGProps } from 'react'

const make = (children: ReactNode) => function Icon(p: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>{children}</svg>
}
export const UpIcon = make(<path d="m6 14.500 6-6 6 6" />)
export const DownIcon = make(<path d="m6 9.500 6 6 6-6" />)
export const LeftIcon = make(<path d="m14.500 6-6 6 6 6" />)
export const RightIcon = make(<path d="m9.500 6 6 6-6 6" />)
export const PauseIcon = make(<path d="M9 6v12M15 6v12" />)
export const PlayIcon = make(<path d="M8 5.500v13l10.500-6.500z" />)
export const CloseIcon = make(<path d="m6.500 6.500 11 11M17.500 6.500l-11 11" />)
export const SpeakerIcon = make(<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.700 7.700 0 0 1 0 11" />)
export const MuteIcon = make(<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 10l4 4M20 10l-4 4" />)
export const TextIcon = make(<path d="M5 7h14M5 12h14M5 17h9" />)
export const TextOffIcon = make(<path d="M5 7h14M5 12h14M5 17h9M4 20 20 4" />)
export const ExpandIcon = make(<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />)
export const ShrinkIcon = make(<path d="M20 10h-6V4M4 14h6v6M14 10l6-6M10 14l-6 6" />)
export const FullIcon = make(<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />)
export const GearIcon = make(<><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>)
export const HeartIcon = make(<path d="M12 19.500S4.500 15 4.500 9.500A4 4 0 0 1 12 7.700a4 4 0 0 1 7.500 1.800c0 5.500-7.500 10-7.500 10z" />)
export const AutoIcon = make(<path d="M5 6.500v11l7-5.500zM12 6.500v11l7-5.500z" />)
export const RestartIcon = make(<path d="M5 12a7 7 0 1 0 2.300-5.200M5 4.500v3.800h3.800" />)
export const CheckIcon = make(<path d="m5.500 12.500 4.200 4.200 8.800-9.400" />)
export const SunIcon = make(<><circle cx="12" cy="12" r="3.800" /><path d="M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2M6 6l1.400 1.400M16.600 16.600 18 18M18 6l-1.400 1.400M7.400 16.600 6 18" /></>)
export const CrossIcon = make(<path d="M12 3.500v17M7 8.500h10" />)
export const BookIcon = make(<path d="M12 6.500C10 5 7.500 4.500 4 4.500v13.500c3.500 0 6 .5 8 2 2-1.500 4.500-2 8-2V4.500c-3.500 0-6 .5-8 2zM12 6.500V20" />)
export const PlusIcon = make(<path d="M12 5v14M5 12h14" />)
