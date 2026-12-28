/** SAMS CRM pricing and trial routes (spec 18). Pure constants, safe in client components. */
export const CRM_SLUG = 'sams-crm'
export const CRM_PRODUCT_PATH = `/products/${CRM_SLUG}/`
export const CRM_PRICING_PATH = `/products/${CRM_SLUG}/pricing/`
export const CRM_TRIAL_PATH = `/products/${CRM_SLUG}/free-trial/`
export const CRM_DEMO_HREF = `/contact/?type=demo&product=${CRM_SLUG}`
export const CRM_ENQUIRY_HREF = `/contact/?type=enquiry&product=${CRM_SLUG}`
