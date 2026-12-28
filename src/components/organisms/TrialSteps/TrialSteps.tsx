import './TrialSteps.css'

const STEPS = [
  {
    title: 'Register',
    text: 'Fill in this form with your agency’s basic details and choose “Start my free trial”. It takes a couple of minutes.',
  },
  {
    title: 'Set your password',
    text: 'We email you a link to set your password. If you can’t see it, check your spam or junk folder.',
  },
  {
    title: 'Complete your business profile',
    text: 'Log in and add your head office location, opening hours, main business email, an example study destination and a few other business details.',
  },
  {
    title: 'Your account goes live',
    text: 'Our team checks your details and switches your account on. Your 14-day trial is then ready to use.',
  },
]

/** "How your free trial is set up" (spec 18, CT-4; CrmTrial.dc.html:146–157). */
export function TrialSteps() {
  return (
    <section aria-labelledby="ct-guide-h" className="c-trial-steps">
      <div className="u-container c-trial-steps__inner">
        <div className="c-trial-steps__intro">
          <h2 className="c-trial-steps__heading" id="ct-guide-h">
            How your free trial is set up
          </h2>
          <p className="c-trial-steps__text">
            There are two short parts to complete before your account goes live. You can contact us
            for help at any point.
          </p>
        </div>
        <ol className="c-trial-steps__list">
          {STEPS.map((step) => (
            <li className="c-trial-steps__step" key={step.title}>
              <h3 className="c-trial-steps__title">{step.title}</h3>
              <p className="c-trial-steps__step-text">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
