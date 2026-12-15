import { useContext, useState } from 'react'
import { Formik } from 'formik'
import * as Yup from 'yup'

import { publicFetch } from '../../util/fetcher'
import { AuthContext } from '../../store/auth'
import ModalContext from '../../store/modal'
import useDemoMode from '../../hooks/useDemoMode'

import Button from '../button'
import Segmented from '../segmented'
import { FormInput, FormStatus } from '../field'
import { Logo } from '../icons'

import styles from './auth-form.module.css'

const username = Yup.string()
  .required('Enter a username.')
  .max(16, 'At most 16 characters.')
  .matches(/^[a-zA-Z0-9_-]+$/, 'Letters, numbers, - and _ only.')
const password = Yup.string()
  .required('Enter a password.')
  .min(6, 'At least 6 characters.')
  .max(50, 'At most 50 characters.')

const SCREENS = {
  login: {
    tab: 'Log in',
    title: 'Welcome back',
    lead: 'Log in to vote, answer and ask.',
    endpoint: '/authenticate',
    submit: 'Log in',
    schema: Yup.object({ username, password }),
    initial: { username: '', password: '' }
  },
  signup: {
    tab: 'Sign up',
    title: 'Create your account',
    lead: 'A username and a password is all it takes.',
    endpoint: '/signup',
    submit: 'Create account',
    schema: Yup.object({
      username,
      password,
      passwordConfirmation: Yup.string()
        .required('Repeat your password.')
        .oneOf([Yup.ref('password')], 'Passwords do not match.')
    }),
    initial: { username: '', password: '', passwordConfirmation: '' }
  }
}

const AuthForms = ({ screen = 'login', headingLevel = 2 }) => {
  const [form, setForm] = useState(screen)
  const { setAuthState } = useContext(AuthContext)
  const { closeAuth } = useContext(ModalContext)
  const demo = useDemoMode()
  const [demoLoading, setDemoLoading] = useState(false)
  const config = SCREENS[form]
  const Heading = `h${headingLevel}`

  const signIn = async (endpoint, values) => {
    const { data } = await publicFetch.post(endpoint, values)
    setAuthState(data)
    closeAuth()
  }

  const continueAsDemo = async () => {
    setDemoLoading(true)
    try {
      await signIn('/authenticate', {
        username: 'visitor',
        password: 'demo-visitor'
      })
    } finally {
      setDemoLoading(false)
    }
  }

  return (
    <div className={styles.auth}>
      <Logo size={36} />
      <div className={styles.intro}>
        <Heading id="auth-title" className={styles.title}>
          {config.title}
        </Heading>
        <p className={styles.lead}>{config.lead}</p>
      </div>

      <Segmented
        label="Account"
        options={['Log in', 'Sign up']}
        value={config.tab}
        onChange={(tab) => setForm(tab === 'Log in' ? 'login' : 'signup')}
        className={styles.switch}
      />

      <Formik
        validateOnBlur={false}
        key={form}
        initialValues={config.initial}
        validationSchema={config.schema}
        onSubmit={async (values, { setStatus }) => {
          try {
            await signIn(config.endpoint, values)
          } catch (error) {
            setStatus(error.response?.data?.message ?? error.message)
          }
        }}
      >
        {({
          values,
          errors,
          touched,
          status,
          handleChange,
          handleBlur,
          handleSubmit,
          isSubmitting
        }) => (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <FormInput
              id={`${form}-username`}
              name="username"
              label="Username"
              autoComplete="username"
              autoFocus
              value={values.username}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.username && errors.username}
            />
            <FormInput
              id={`${form}-password`}
              name="password"
              type="password"
              label="Password"
              autoComplete={
                form === 'login' ? 'current-password' : 'new-password'
              }
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.password && errors.password}
            />
            {form === 'signup' && (
              <FormInput
                id="signup-confirm"
                name="passwordConfirmation"
                type="password"
                label="Confirm password"
                autoComplete="new-password"
                value={values.passwordConfirmation}
                onChange={handleChange}
                onBlur={handleBlur}
                error={
                  touched.passwordConfirmation && errors.passwordConfirmation
                }
              />
            )}
            <FormStatus>{status}</FormStatus>
            <Button
              type="submit"
              variant="primary"
              full
              isLoading={isSubmitting}
            >
              {config.submit}
            </Button>
          </form>
        )}
      </Formik>

      {demo && (
        <div className={styles.demo}>
          <p>
            <strong>Demo mode.</strong> Any username and password work, and
            nothing leaves your browser.
          </p>
          <Button full isLoading={demoLoading} onClick={continueAsDemo}>
            Continue as a demo user
          </Button>
        </div>
      )}
    </div>
  )
}

export default AuthForms
