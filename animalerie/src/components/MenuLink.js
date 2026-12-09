import { NavLink } from "react-router-dom";

function MenuLink({ to, label }) {
  return (
    <li className="nav-item">
      <NavLink
        to={to}
        className={({ isActive }) =>
          "nav-link" + (isActive ? " active" : "")
        }
      >
        {label}
      </NavLink>
    </li>
  );
}

export default MenuLink;