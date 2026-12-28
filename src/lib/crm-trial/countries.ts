/**
 * Country list for the trial form (spec 18, CT-5): the design's ISO codes, English (GB) names, sorted.
 * Built once per server process (plan: "build the list once at module level").
 */
const CODES =
  'AF AX AL DZ AS AD AO AI AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR BN BG BF BI KH CM CA CV KY CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GI GR GD GU GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(
    ' ',
  )

export interface CountryOption {
  value: string
  label: string
}

function build(): CountryOption[] {
  let names: Intl.DisplayNames | null = null
  try {
    names = new Intl.DisplayNames(['en-GB'], { type: 'region' })
  } catch {
    names = null
  }
  return CODES.map((code) => ({ value: code, label: names?.of(code) ?? code })).sort((a, b) =>
    a.label.localeCompare(b.label, 'en-GB'),
  )
}

export const COUNTRY_OPTIONS: readonly CountryOption[] = build()

const BY_CODE = new Map(COUNTRY_OPTIONS.map((c) => [c.value, c.label]))

export function countryName(code: string): string | null {
  return BY_CODE.get(code) ?? null
}
