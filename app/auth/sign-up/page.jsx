import AuthForm from "../AuthForm";

export const metadata = { title: "Create an account | GeoLens" };

export default function SignUpPage() {
  return (
    <main id="main" className="container screen" tabIndex={-1}>
      <div className="screen-col flow">
        <div className="flow--tight">
          <p className="eyebrow">Editor</p>
          <h1>Create an account</h1>
        </div>
        <p className="summary">Anyone can create an account, but only emails on the editor list can edit the story.</p>
        <AuthForm mode="sign-up" />
      </div>
    </main>
  );
}
