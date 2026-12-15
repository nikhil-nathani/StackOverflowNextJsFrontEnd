import { createContext } from 'react'

const ModalContext = createContext({ openAuth: () => {}, closeAuth: () => {} })

export default ModalContext
