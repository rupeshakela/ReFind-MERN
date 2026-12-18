import { BrowserRouter, Navigate, Route, Routes } from "./router";
import "./App.css";
import { Home } from "./Visual/Home";
import { New } from "./Visual/New";
import { Edit } from "./Visual/Edit";
import { Show } from "./Visual/Show";
import { Login } from "./pages/Login";
import { SignUp } from "./pages/SignUp";
import { Profile } from "./pages/Profile";
import { Buy } from "./pages/Buy";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/prds" element={<Home />} />
        <Route path="/prds/new" element={<New />} />
        <Route path="/prds/:id" element={<Show />} />
        <Route path="/prds/:id/edit" element={<Edit />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signin" element={<SignUp />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/buy" element={<Buy />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
