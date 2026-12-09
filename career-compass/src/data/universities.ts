export type InstitutionCategory =
  | 'university'
  | 'polytechnic'
  | 'college-of-education'
  | 'college-of-agriculture'
  | 'college-of-health'
  | 'college-of-nursing'
  | 'specialised'

export interface University {
  id: string
  name: string
  type: 'federal' | 'state' | 'private'
  category: InstitutionCategory
  state: string
  catchmentStates: string[]
}

export const UNIVERSITIES: University[] = [
  // Federal universities (top ones)
  { id: 'UNILAG', name: 'University of Lagos', type: 'federal', category: 'university', state: 'Lagos', catchmentStates: ['Lagos', 'Ogun'] },
  { id: 'UI', name: 'University of Ibadan', type: 'federal', category: 'university', state: 'Oyo', catchmentStates: ['Oyo', 'Osun', 'Ogun', 'Kwara'] },
  { id: 'OAU', name: 'Obafemi Awolowo University', type: 'federal', category: 'university', state: 'Osun', catchmentStates: ['Osun', 'Oyo', 'Ondo', 'Ekiti'] },
  { id: 'UNIBEN', name: 'University of Benin', type: 'federal', category: 'university', state: 'Edo', catchmentStates: ['Edo', 'Delta', 'Ondo'] },
  { id: 'UNN', name: 'University of Nigeria, Nsukka', type: 'federal', category: 'university', state: 'Enugu', catchmentStates: ['Enugu', 'Anambra', 'Ebonyi', 'Abia', 'Imo'] },
  { id: 'ABU', name: 'Ahmadu Bello University', type: 'federal', category: 'university', state: 'Kaduna', catchmentStates: ['Kaduna', 'Kano', 'Katsina', 'Jigawa', 'Zamfara', 'Sokoto', 'Kebbi'] },
  { id: 'UNILORIN', name: 'University of Ilorin', type: 'federal', category: 'university', state: 'Kwara', catchmentStates: ['Kwara', 'Niger', 'Kogi'] },
  { id: 'FUTA', name: 'Federal University of Technology, Akure', type: 'federal', category: 'university', state: 'Ondo', catchmentStates: ['Ondo', 'Ekiti', 'Osun'] },
  { id: 'FUTO', name: 'Federal University of Technology, Owerri', type: 'federal', category: 'university', state: 'Imo', catchmentStates: ['Imo', 'Abia', 'Anambra'] },
  { id: 'BUK', name: 'Bayero University Kano', type: 'federal', category: 'university', state: 'Kano', catchmentStates: ['Kano', 'Jigawa', 'Katsina'] },
  { id: 'UNICAL', name: 'University of Calabar', type: 'federal', category: 'university', state: 'Cross River', catchmentStates: ['Cross River', 'Akwa Ibom'] },
  { id: 'UNIPORT', name: 'University of Port Harcourt', type: 'federal', category: 'university', state: 'Rivers', catchmentStates: ['Rivers', 'Bayelsa'] },
  { id: 'LASU', name: 'Lagos State University', type: 'state', category: 'university', state: 'Lagos', catchmentStates: ['Lagos'] },
  { id: 'OOU', name: 'Olabisi Onabanjo University', type: 'state', category: 'university', state: 'Ogun', catchmentStates: ['Ogun'] },
  { id: 'EKSU', name: 'Ekiti State University', type: 'state', category: 'university', state: 'Ekiti', catchmentStates: ['Ekiti'] },
  { id: 'AAU', name: 'Ambrose Alli University', type: 'state', category: 'university', state: 'Edo', catchmentStates: ['Edo'] },
  { id: 'DELSU', name: 'Delta State University', type: 'state', category: 'university', state: 'Delta', catchmentStates: ['Delta'] },
  { id: 'Babcock', name: 'Babcock University', type: 'private', category: 'university', state: 'Ogun', catchmentStates: [] },
  { id: 'Covenant', name: 'Covenant University', type: 'private', category: 'university', state: 'Ogun', catchmentStates: [] },
  { id: 'Afe', name: 'Afe Babalola University', type: 'private', category: 'university', state: 'Ekiti', catchmentStates: [] },
]

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
  'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau',
  'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'
]

export const ELDS_STATES = [
  'Adamawa', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Ebonyi',
  'Gombe', 'Jigawa', 'Kebbi', 'Kogi', 'Kwara', 'Niger', 'Plateau', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara'
]
