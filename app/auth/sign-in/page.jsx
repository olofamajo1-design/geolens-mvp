import AuthForm from "../AuthForm";

export const metadata = { title: "Sign in | GeoLens" };

export default function SignInPage() {
  return (
    <main id="main" className="container screen" tabIndex={-1}>
      <div className="screen-col flow">
        <div className="flow--tight">
          <p className="eyebrow">Editor</p>
          <h1>Sign in</h1>
        </div>
        <p className="summary">Only GeoLens editors can add or change the story.</p>
        <AuthForm mode="sign-in" />
      </div>
    </main>
  );
}
