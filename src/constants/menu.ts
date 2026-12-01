export interface MenuItem {
  label: string
  href: string
  programType?: string
  category?: string
  matchPath?: string
}

export const MENU_ITEMS: MenuItem[] = [
  {
    label: "Trips",
    href: "/all?program_type=TRIP",
    programType: "TRIP",
  },
  {
    label: "Classes & Training",
    href: "/all?program_type=CLASS",
    programType: "CLASS",
  },
  // {
  //   label: "Ski Resorts",
  //   href: "/all?category=ski_resorts",
  //   category: "ski_resorts",
  // },
  // {
  //   label: "Hotels",
  //   href: "/hotels",
  //   matchPath: "/hotels",
  // },
  {
    label: "About SNOWVIBES",
    href: "/about",
    matchPath: "/about",
  },
  {
    label: "Contact",
    href: "/contact",
    matchPath: "/contact",
  },
]
