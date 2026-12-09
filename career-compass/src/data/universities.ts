export interface University {
  id: string
  name: string
  type: 'federal' | 'state' | 'private'
  state: string
  catchmentStates: string[]
}

export const UNIVERSITIES: University[] = [
  // Federal universities (top ones)
  { id: 'UNILAG', name: 'University of Lagos', type: 'federal', state: 'Lagos', catchmentStates: ['Lagos', 'Ogun'] },
  { id: 'UI', name: 'University of Ibadan', type: 'federal', state: 'Oyo', catchmentStates: ['Oyo', 'Osun', 'Ogun', 'Kwara'] },
  { id: 'OAU', name: 'Obafemi Awolowo University', type: 'federal', state: 'Osun', catchmentStates: ['Osun', 'Oyo', 'Ondo', 'Ekiti'] },
  { id: 'UNIBEN', name: 'University of Benin', type: 'federal', state: 'Edo', catchmentStates: ['Edo', 'Delta', 'Ondo'] },
  { id: 'UNN', name: 'University of Nigeria, Nsukka', type: 'federal', state: 'Enugu', catchmentStates: ['Enugu', 'Anambra', 'Ebonyi', 'Abia', 'Imo'] },
  { id: 'ABU', name: 'Ahmadu Bello University', type: 'federal', state: 'Kaduna', catchmentStates: ['Kaduna', 'Kano', 'Katsina', 'Jigawa', 'Zamfara', 'Sokoto', 'Kebbi'] },
  { id: 'UNILORIN', name: 'University of Ilorin', type: 'federal', state: 'Kwara', catchmentStates: ['Kwara', 'Niger', 'Kogi'] },
  { id: 'FUTA', name: 'Federal University of Technology, Akure', type: 'federal', state: 'Ondo', catchmentStates: ['Ondo', 'Ekiti', 'Osun'] },
  { id: 'FUTO', name: 'Federal University of Technology, Owerri', type: 'federal', state: 'Imo', catchmentStates: ['Imo', 'Abia', 'Anambra'] },
  { id: 'BUK', name: 'Bayero University Kano', type: 'federal', state: 'Kano', catchmentStates: ['Kano', 'Jigawa', 'Katsina'] },
  { id: 'UNICAL', name: 'University of Calabar', type: 'federal', state: 'Cross River', catchmentStates: ['Cross River', 'Akwa Ibom'] },
  { id: 'UNIPORT', name: 'University of Port Harcourt', type: 'federal', state: 'Rivers', catchmentStates: ['Rivers', 'Bayelsa'] },
  { id: 'LASU', name: 'Lagos State University', type: 'state', state: 'Lagos', catchmentStates: ['Lagos'] },
  { id: 'OOU', name: 'Olabisi Onabanjo University', type: 'state', state: 'Ogun', catchmentStates: ['Ogun'] },
  { id: 'EKSU', name: 'Ekiti State University', type: 'state', state: 'Ekiti', catchmentStates: ['Ekiti'] },
  { id: 'AAU', name: 'Ambrose Alli University', type: 'state', state: 'Edo', catchmentStates: ['Edo'] },
  { id: 'DELSU', name: 'Delta State University', type: 'state', state: 'Delta', catchmentStates: ['Delta'] },
  { id: 'Babcock', name: 'Babcock University', type: 'private', state: 'Ogun', catchmentStates: [] },
  { id: 'Covenant', name: 'Covenant University', type: 'private', state: 'Ogun', catchmentStates: [] },
  { id: 'Afe', name: 'Afe Babalola University', type: 'private', state: 'Ekiti', catchmentStates: [] },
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
