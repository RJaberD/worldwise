import { NavLink } from "react-router-dom";
import styles from "./AppNav.module.css";
function AppNav() {
  return (
    <nav className={styles.nav}>
      <ul>
        <li>
          <NavLink to="cities">Cities</NavLink>
          {/* AGE AVALES / BEZARI KOLESH ROO TAQIR MIDE */}
        </li>
        <li>
          <NavLink to="countries">Countris</NavLink>
        </li>
      </ul>
    </nav>
  );
}

export default AppNav;
