export interface NewAccountFormValues {
  name: string
  type: string
  balance: string
  color: string
}

export interface CreateAccountPayload {
  name: string
  type: string
  balance: number
  color: string
}