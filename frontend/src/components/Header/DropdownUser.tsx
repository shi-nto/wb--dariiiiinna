import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const DropdownUser = () => {
  const { isAuthenticated, logout } = useAuth();

  if (isAuthenticated) {
    return (
      <Link
        to="#"
        onClick={(e) => {
          e.preventDefault();
          logout();
        }}
        className="flex items-center gap-2 rounded-md bg-danger py-2 px-4 font-medium text-white hover:bg-opacity-90"
      >
        <svg
          className="fill-current"
          width="16"
          height="16"
          viewBox="0 0 22 22"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M15.5375 0.618744H11.6531C10.7594 0.618744 10.0031 1.37499 10.0031 2.26874V4.64062C10.0031 5.05312 10.3469 5.39687 10.7594 5.39687C11.1719 5.39687 11.55 5.05312 11.55 4.64062V2.23437C11.55 2.16562 11.5844 2.13124 11.6531 2.13124H15.5375C16.3625 2.13124 17.0156 2.78437 17.0156 3.60937V18.3562C17.0156 19.1812 16.3625 19.8344 15.5375 19.8344H11.6531C11.5844 19.8344 11.55 19.8 11.55 19.7312V17.3594C11.55 16.9469 11.2062 16.6031 10.7594 16.6031C10.3125 16.6031 10.0031 16.9469 10.0031 17.3594V19.7312C10.0031 20.625 10.7594 21.3812 11.6531 21.3812H15.5375C17.2219 21.3812 18.5625 20.0062 18.5625 18.3562V3.64374C18.5625 1.95937 17.1875 0.618744 15.5375 0.618744Z"
            fill=""
          />
          <path
            d="M6.05001 11.7563H12.2031C12.6156 11.7563 12.9594 11.4125 12.9594 11C12.9594 10.5875 12.6156 10.2438 12.2031 10.2438H6.08439L8.21564 8.07813C8.52501 7.76875 8.52501 7.2875 8.21564 6.97812C7.90626 6.66875 7.42501 6.66875 7.11564 6.97812L3.67814 10.4844C3.36876 10.7938 3.36876 11.275 3.67814 11.5844L7.11564 15.0906C7.25314 15.2281 7.45939 15.3312 7.66564 15.3312C7.87189 15.3312 8.04376 15.2625 8.21564 15.125C8.52501 14.8156 8.52501 14.3344 8.21564 14.025L6.05001 11.7563Z"
            fill=""
          />
        </svg>
        Déconnexion
      </Link>
    );
  }

  return (
    <Link
      to="/auth/signin"
      className="flex items-center gap-2 rounded-md bg-primary py-2 px-4 font-medium text-white hover:bg-opacity-90"
    >
      <svg
        className="fill-current"
        width="16"
        height="16"
        viewBox="0 0 22 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M11 11C14.0375 11 16.5 8.5375 16.5 5.5C16.5 2.4625 14.0375 0 11 0C7.9625 0 5.5 2.4625 5.5 5.5C5.5 8.5375 7.9625 11 11 11Z"
          fill=""
        />
        <path
          d="M11 13.75C6.83125 13.75 3.4375 16.4312 3.4375 19.7375V19.8125C3.4375 20.4625 3.96875 21 4.625 21H17.375C18.0312 21 18.5625 20.4625 18.5625 19.8125V19.7375C18.5625 16.4312 15.1687 13.75 11 13.75Z"
          fill=""
        />
      </svg>
      Connexion
    </Link>
  );
};

export default DropdownUser;
