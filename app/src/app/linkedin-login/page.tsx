import React from "react";

const page = () => {
  return (
    <div>
      <div className="card-layout">
        <div id="organic-div">
          <div className="header__content">
            <h1 className="header__content__heading">Sign in</h1>
            <p className="header__content__subheading">
              Stay updated on your professional world.
            </p>
          </div>
          {/**/}
          <form
            method="post"
            className="login__form"
            action="/checkpoint/lg/login-submit">
            <input
              name="csrfToken"
              defaultValue="ajax:2350853479604008734"
              type="hidden"
            />
            <code id="login_form_validation_error_username">
              {/*"Please enter a valid username."*/}
            </code>
            <code id="consumer_login__text_plain__large_username">
              {/*"Email or phone number must be between 3 to 128
        characters."*/}
            </code>
            <code id="consumer_login__text_plain__no_username">
              {/*"Please enter an email address or phone number."*/}
            </code>
            <div className="form__input--floating margin-top-24">
              {/**/}
              <input
                id="username"
                name="session_key"
                aria-describedby="error-for-username"
                required
                autoFocus
                aria-label="Email or phone"
                type="text"
              />
              <label
                className="form__label--floating"
                htmlFor="username"
                aria-hidden="true">
                Email or phone
              </label>
              <div
                error-for="username"
                id="error-for-username"
                className="form__label--error hidden__imp"
                role="alert"
                aria-live="assertive">
                {/**/}
              </div>
            </div>
            <code id="domainSuggestion">{/*false*/}</code>
            {/**/}
            <input name="ac" defaultValue="{0}" type="hidden" />
            <input name="loginFailureCount" defaultValue="{0}" type="hidden" />
            <input
              name="sIdString"
              defaultValue="6e1c9235-4fce-4b2b-a089-f35b5b0760a6"
              type="hidden"
            />
            <input
              id="pkSupported"
              name="pkSupported"
              defaultValue="true"
              type="hidden"
            />
            <input
              name="parentPageKey"
              defaultValue="d_checkpoint_lg_consumerLogin"
              type="hidden"
            />
            <input
              name="pageInstance"
              defaultValue="urn:li:page:checkpoint_lg_sign_in_with_another_account;q6FPdi1/RQOTWBBsRJ/EnA=="
              type="hidden"
            />
            <input name="trk" type="hidden" />
            <input name="authUUID" type="hidden" />
            <input name="session_redirect" type="hidden" />
            <input
              name="loginCsrfParam"
              defaultValue="cf73c94b-13f4-4a3a-83d2-f5446b2053d9"
              type="hidden"
            />
            <input
              name="fp_data"
              defaultValue="default"
              id="fp_data_login"
              type="hidden"
            />
            <input
              name="apfc"
              defaultValue="{}"
              id="apfc-login"
              type="hidden"
            />
            <input name="_d" defaultValue="d" type="hidden" />
            {/**/}
            {/**/}
            <input
              name="showGoogleOneTapLogin"
              defaultValue="true"
              type="hidden"
            />
            <input name="showAppleLogin" defaultValue="true" type="hidden" />
            <input
              name="showMicrosoftLogin"
              defaultValue="true"
              type="hidden"
            />
            <code id="i18nShow">{/*"Show"*/}</code>
            <code id="i18nHide">{/*"Hide"*/}</code>
            <input
              name="controlId"
              defaultValue="d_checkpoint_lg_consumerLogin-login_submit_button"
              type="hidden"
            />
            <code id="consumer_login__text_plain__empty_password">
              {/*"Please enter a password."*/}
            </code>
            <code id="consumer_login__text_plain__small_password">
              {/*"The password you provided must have at least 6
        characters."*/}
            </code>
            <code id="consumer_login__text_plain__large_password">
              {/*"The password you provided must have at most 400
        characters."*/}
            </code>
            <code id="consumer_login__text_plain__wrong_password">
              {/*"Hmm, that’s not the right password. Please try again"*/}
            </code>
            <code id="consumer_login__text_plain__large_password_200_chars">
              {/*"The password you provided must have at most 200
        characters."*/}
            </code>
            <div className="form__input--floating margin-top-24">
              {/**/}
              <input
                id="password"
                aria-describedby="error-for-password"
                name="session_password"
                required
                aria-label="Password"
                type="password"
              />
              <label
                htmlFor="password"
                className="form__label--floating"
                aria-hidden="true">
                Password
              </label>
              <span
                id="password-visibility-toggle"
                className="button__password-visibility"
                role="button">
                Show
              </span>
              <div
                error-for="password"
                id="error-for-password"
                className="form__label--error hidden__imp"
                role="alert"
                aria-live="assertive">
                {/**/}
              </div>
            </div>
            <a
              href="/checkpoint/rp/request-password-reset"
              className="btn__tertiary--medium forgot-password"
              data-cie-control-urn="forgot-password-btn">
              Forgot password?
            </a>
            {/**/} {/**/}
            <div className="login__form_action_container">
              {/**/}
              <button
                className="btn__primary--large from__button--floating"
                data-litms-control-urn="login-submit"
                aria-label="Sign in"
                type="submit">
                Sign in
              </button>
            </div>
          </form>
          <div className="alternate-signin-container">
            <div
              id="or-separator"
              className="or-separator margin-top-12 snapple-seperator">
              <span className="or-text">or</span>
            </div>
            {/**/}
            {/**/}
            {/**/}
            <p className="google-auth-button__tc">
              By clicking Continue, you agree to LinkedIn’s
              <a
                href="/legal/user-agreement"
                target="_blank"
                data-tracking-will-navigate="true">
                User Agreement
              </a>
              ,
              <a
                href="/legal/privacy-policy"
                target="_blank"
                data-tracking-will-navigate="true">
                Privacy Policy
              </a>
              , and
              <a
                href="/legal/cookie-policy"
                target="_blank"
                data-tracking-will-navigate="true">
                Cookie Policy
              </a>
              .
            </p>
            <div className="alternate-signin__btn--google margin-top-12">
              <div className="S9gUrf-YoZ4jf">
                <div />
                <iframe
                  src="https://accounts.google.com/gsi/button?logo_alignment=center&shape=pill&size=large&text=continue_with&theme=undefined&type=undefined&width=302&client_id=990339570472-k6nqn1tpmitg8pui82bfaun3jrpmiuhs.apps.googleusercontent.com&iframe_id=gsi_598503_444660&as=vc2vyv2yYS08M5FiPlJdEw&hl=en_US"
                  allow="identity-credentials-get"
                  id="gsi_598503_444660"
                  title="Sign in with Google Button"
                />
              </div>
            </div>
            {/**/}
            <div className="microsoft-auth-button w-full">
              {/**/}
              <div
                className="microsoft-auth-button__placeholder"
                data-text="signin_with"
              />
            </div>
            <button
              className="sign-in-with-apple-button"
              aria-label="Sign in with Apple"
              type="button">
              <svg
                width="{24}"
                height="{24}"
                viewBox="0 2 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <rect width="{24}" height="{24}" fill="transparent" />
                <path
                  d="M17.569 12.6254C17.597 15.652 20.2179 16.6592 20.247 16.672C20.2248 16.743 19.8282 18.1073 18.8662 19.5166C18.0345 20.735 17.1714 21.9488 15.8117 21.974C14.4756 21.9986 14.046 21.1799 12.5185 21.1799C10.9915 21.1799 10.5142 21.9489 9.2495 21.9987C7.93704 22.0485 6.93758 20.6812 6.09906 19.4673C4.38557 16.9842 3.0761 12.4508 4.83438 9.39061C5.70786 7.87092 7.26882 6.90859 8.96311 6.88391C10.2519 6.85927 11.4683 7.753 12.2562 7.753C13.0436 7.753 14.5219 6.67821 16.0759 6.83605C16.7265 6.8632 18.5527 7.09947 19.7253 8.81993C19.6309 8.87864 17.5463 10.095 17.569 12.6254ZM15.058 5.1933C15.7548 4.34789 16.2238 3.171 16.0959 2C15.0915 2.04046 13.877 2.67085 13.1566 3.5158C12.5109 4.26404 11.9455 5.46164 12.0981 6.60946C13.2176 6.69628 14.3612 6.03925 15.058 5.1933Z"
                  fill="black"
                />
              </svg>
              <span className="sign-in-with-apple-button__text">
                Sign in with Apple
              </span>
            </button>
            <code id="appleSignInLibScriptPath">
              {/*"https://static.licdn.com/sc/h/1gpe377m8n1eq73qveizv5onv"*/}
            </code>
            <code id="i18nErrorAppleSignInGeneralErrorMessage">
              {/*"Something went wrong. Please try using username and
        password."*/}
            </code>
            <code id="lix_checkpoint_auth_nexus_apple_flow">{/*false*/}</code>
            {/**/} {/**/} {/**/} {/**/}
            <form
              className="microsoft-auth"
              action="/uas/login-submit"
              method="post">
              <input
                name="loginCsrfParam"
                defaultValue="cf73c94b-13f4-4a3a-83d2-f5446b2053d9"
                type="hidden"
              />
              {/**/}
              <input
                name="trk"
                defaultValue="d_checkpoint_lg_consumerLogin_microsoft-auth-submit"
                type="hidden"
              />
              <div className="loader loader--full-screen">
                <div className="loader__container mb-2 overflow-hidden"></div>
              </div>
            </form>
            <code id="microsoftAuthLibraryPath">
              {/*"https://static.licdn.com/sc/h/7kewwbk0p2dthzs10jar2ce0z"*/}
            </code>
            {/**/} {/**/}
            <code id="googleGSILibPath">
              {/*"https://static.licdn.com/sc/h/aofke6z5sqc44bjlvj6yr05c8"*/}
            </code>
            <code id="useGoogleGSILibraryTreatment">{/*"middle"*/}</code>
            <code id="usePasskeyLogin">{/*"support"*/}</code>
          </div>
        </div>
        <div id="otp-div" className="hidden__imp">
          <div className="otp-success-container">
            <h2 className="otp__header__content">
              We’ve emailed a one-time link to your primary email address
            </h2>
            <p className="medium_text subheader__content">
              Click on the link to sign in instantly to your LinkedIn account.
            </p>
            <div className="mailbox__logo" aria-hidden="true"></div>
            <p className="medium_text footer__content">
              If you don’t see the email in your inbox, check your spam folder.
            </p>
            <button
              className="resend-button margin-top-12"
              id="btn-resend-otp"
              aria-label="Resend email"
              type="button">
              Resend email
            </button>
            <button
              className="otp-back-button"
              id="otp-cancel-button"
              aria-label="Back">
              Back
            </button>
          </div>
          {/**/}
        </div>
      </div>
    </div>
  );
};

export default page;
