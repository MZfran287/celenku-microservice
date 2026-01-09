import { useState } from "react";

function App() {
  const [email, setEmail] = useState("test@mail.com");
  const [password, setPassword] = useState("123456");
  const [token, setToken] = useState("");
  const [profile, setProfile] = useState(null);
  const [wallet, setWallet] = useState(null);

  const AUTH_URL = process.env.REACT_APP_AUTH_URL;
  const USER_URL = process.env.REACT_APP_USER_URL;
  const WALLET_URL = process.env.REACT_APP_WALLET_URL;

  async function register() {
    const res = await fetch(`${AUTH_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    alert(JSON.stringify(await res.json()));
  }

  async function login() {
    const res = await fetch(`${AUTH_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.token) setToken(data.token);
    alert(JSON.stringify(data));
  }

  async function getProfile() {
    const res = await fetch(`${USER_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setProfile(data.profile);
  }

  async function getBalance() {
    const res = await fetch(`${WALLET_URL}/wallet/balance`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setWallet(data.wallet);
  }

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h1>CelenKu Microservices</h1>

      <div>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" />
        <input
          value={password}
          type="password"
          onChange={(e) => setPassword(e.target.value)}
          placeholder="password"
        />
      </div>

      <button onClick={register}>Register</button>
      <button onClick={login}>Login</button>

      <p><b>Token:</b> {token ? token.slice(0, 40) + "..." : "Belum login"}</p>

      <button disabled={!token} onClick={getProfile}>Get Profile</button>
      <button disabled={!token} onClick={getBalance}>Get Balance</button>

      {profile && <pre>{JSON.stringify(profile, null, 2)}</pre>}
      {wallet && <pre>{JSON.stringify(wallet, null, 2)}</pre>}
    </div>
  );
}

export default App;
