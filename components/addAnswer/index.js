import { useContext } from 'react'
import Link from 'next/link'
import { Formik } from 'formik'
import * as Yup from 'yup'

import { FetchContext } from '../../store/fetch'
import { AuthContext } from '../../store/auth'
import ModalContext from '../../store/modal'

import Button from '../button'
import MarkdownEditor from '../markdownEditor'
import { FormStatus } from '../field'
import { TagList } from '../tag'

import styles from './add-answer.module.css'

const AddAnswer = ({ question, setQuestion }) => {
  const { authAxios } = useContext(FetchContext)
  const { isAuthenticated } = useContext(AuthContext)
  const { openAuth } = useContext(ModalContext)

  return (
    <section className={styles.section} aria-labelledby="your-answer">
      <h2 id="your-answer" className={styles.heading}>
        Your <span className="mark">answer</span>
      </h2>
      <Formik
        validateOnBlur={false}
        initialValues={{ text: '' }}
        validationSchema={Yup.object({
          text: Yup.string()
            .required('Write your answer first.')
            .min(30, 'Answers need at least 30 characters.')
            .max(30000, 'Answers can be at most 30,000 characters.')
        })}
        onSubmit={async (values, { setStatus, resetForm, setSubmitting }) => {
          if (!isAuthenticated()) {
            setSubmitting(false)
            openAuth('login')
            return
          }
          try {
            const { data } = await authAxios.post(
              `/answer/${question.id}`,
              values
            )
            setQuestion(data)
            resetForm()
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
          setFieldValue,
          isSubmitting
        }) => (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <MarkdownEditor
              id="answer-text"
              name="text"
              label="Your answer"
              hideLabel
              rows={8}
              placeholder="Explain the fix, then show the code. Mention versions if they matter."
              value={values.text}
              onChange={handleChange}
              onValueChange={(v) => setFieldValue('text', v)}
              onBlur={handleBlur}
              error={touched.text && errors.text}
            />
            <FormStatus>{status}</FormStatus>
            <div className={styles.submit}>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                Post your answer
              </Button>
              {!isAuthenticated() && (
                <p className={styles.note}>
                  You will be asked to log in first.
                </p>
              )}
            </div>
          </form>
        )}
      </Formik>
      <div className={styles.more}>
        <span>Not what you were looking for? Browse</span>
        <TagList tags={question.tags} label="Question tags" />
        <span>
          or <Link href="/questions/ask">ask your own question</Link>.
        </span>
      </div>
    </section>
  )
}

export default AddAnswer
