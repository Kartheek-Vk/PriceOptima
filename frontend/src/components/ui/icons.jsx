const createIcon = (paths, viewBox = '0 0 24 24') =>
  function Icon({ className = 'h-5 w-5' }) {
    return (
      <svg aria-hidden="true" className={className} fill="none" viewBox={viewBox} xmlns="http://www.w3.org/2000/svg">
        {paths}
      </svg>
    );
  };

const stroke = { stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: 1.8 };

export const LogoIcon = createIcon(
  <>
    <path d="M5 7.5C5 6.11929 6.11929 5 7.5 5H16.5C17.8807 5 19 6.11929 19 7.5V16.5C19 17.8807 17.8807 19 16.5 19H7.5C6.11929 19 5 17.8807 5 16.5V7.5Z" {...stroke} />
    <path d="M8.5 15.5L11 12L13 14L15.5 9.5" {...stroke} />
  </>
);

export const MenuIcon = createIcon(
  <>
    <path d="M4 7H20" {...stroke} />
    <path d="M4 12H20" {...stroke} />
    <path d="M4 17H20" {...stroke} />
  </>
);

export const DashboardIcon = createIcon(
  <>
    <rect x="4.5" y="4.5" width="6.5" height="6.5" rx="1.5" {...stroke} />
    <rect x="13" y="4.5" width="6.5" height="10" rx="1.5" {...stroke} />
    <rect x="4.5" y="13" width="6.5" height="6.5" rx="1.5" {...stroke} />
    <rect x="13" y="16.5" width="6.5" height="3" rx="1.5" {...stroke} />
  </>
);

export const ProductsIcon = createIcon(
  <>
    <path d="M12 4L19 7.5L12 11L5 7.5L12 4Z" {...stroke} />
    <path d="M5 7.5V16.5L12 20L19 16.5V7.5" {...stroke} />
    <path d="M12 11V20" {...stroke} />
  </>
);

export const DemandIcon = createIcon(
  <>
    <path d="M5 17L10 12L13 15L19 8" {...stroke} />
    <path d="M15 8H19V12" {...stroke} />
  </>
);

export const PricingIcon = createIcon(
  <>
    <path d="M12 4V20" {...stroke} />
    <path d="M16.5 7.5C16.5 6.11929 14.4853 5 12 5C9.51472 5 7.5 6.11929 7.5 7.5C7.5 8.88071 9.51472 10 12 10C14.4853 10 16.5 11.1193 16.5 12.5C16.5 13.8807 14.4853 15 12 15C9.51472 15 7.5 13.8807 7.5 12.5" {...stroke} />
  </>
);

export const InventoryIcon = createIcon(
  <>
    <path d="M6 8L12 4L18 8V16L12 20L6 16V8Z" {...stroke} />
    <path d="M6 8L12 12L18 8" {...stroke} />
    <path d="M12 12V20" {...stroke} />
  </>
);

export const ProfitIcon = createIcon(
  <>
    <path d="M5 18H19" {...stroke} />
    <path d="M7 15L10 11L13 13L17 7" {...stroke} />
    <path d="M14 7H17V10" {...stroke} />
  </>
);

export const AlertsIcon = createIcon(
  <>
    <path d="M12 5C9.79086 5 8 6.79086 8 9V11.5C8 12.4283 7.63125 13.3185 6.97487 13.9749L6 14.9497V16H18V14.9497L17.0251 13.9749C16.3687 13.3185 16 12.4283 16 11.5V9C16 6.79086 14.2091 5 12 5Z" {...stroke} />
    <path d="M10.5 18C10.8583 18.6217 11.3875 19 12 19C12.6125 19 13.1417 18.6217 13.5 18" {...stroke} />
  </>
);

export const DatasetsIcon = createIcon(
  <>
    <ellipse cx="12" cy="6.5" rx="6.5" ry="2.5" {...stroke} />
    <path d="M5.5 6.5V12.5C5.5 13.8807 8.41015 15 12 15C15.5899 15 18.5 13.8807 18.5 12.5V6.5" {...stroke} />
    <path d="M5.5 12.5V17.5C5.5 18.8807 8.41015 20 12 20C15.5899 20 18.5 18.8807 18.5 17.5V12.5" {...stroke} />
  </>
);

export const SettingsIcon = createIcon(
  <>
    <path d="M12 8.5C10.067 8.5 8.5 10.067 8.5 12C8.5 13.933 10.067 15.5 12 15.5C13.933 15.5 15.5 13.933 15.5 12C15.5 10.067 13.933 8.5 12 8.5Z" {...stroke} />
    <path d="M19 12C19 11.3008 18.3262 10.7524 18.1193 10.1015C17.9056 9.42956 18.0992 8.54705 17.7003 7.99665C17.2978 7.44154 16.4046 7.3489 15.8495 6.94642C15.2991 6.54754 14.4165 6.74105 13.7446 6.52739C13.0937 6.3205 12.5454 5.64667 11.8462 5.64667C11.147 5.64667 10.5987 6.3205 9.94777 6.52739C9.27584 6.74105 8.39332 6.54754 7.84293 6.94642C7.28782 7.3489 6.39518 7.44154 5.9927 7.99665C5.59381 8.54705 5.78733 9.42956 5.57367 10.1015C5.36678 10.7524 4.69295 11.3008 4.69295 12C4.69295 12.6992 5.36678 13.2476 5.57367 13.8985C5.78733 14.5704 5.59381 15.4529 5.9927 16.0034C6.39518 16.5585 7.28782 16.6511 7.84293 17.0536C8.39332 17.4525 9.27584 17.259 9.94777 17.4726C10.5987 17.6795 11.147 18.3533 11.8462 18.3533C12.5454 18.3533 13.0937 17.6795 13.7446 17.4726C14.4165 17.259 15.2991 17.4525 15.8495 17.0536C16.4046 16.6511 17.2978 16.5585 17.7003 16.0034C18.0992 15.4529 17.9056 14.5704 18.1193 13.8985C18.3262 13.2476 19 12.6992 19 12Z" {...stroke} />
  </>
);

export const ChatIcon = createIcon(
  <>
    <path d="M6 7.5C6 6.11929 7.11929 5 8.5 5H15.5C16.8807 5 18 6.11929 18 7.5V13.5C18 14.8807 16.8807 16 15.5 16H10L6 19V7.5Z" {...stroke} />
    <path d="M9 9.5H15" {...stroke} />
    <path d="M9 12.5H13" {...stroke} />
  </>
);

export const SearchIcon = createIcon(
  <>
    <circle cx="11" cy="11" r="5.5" {...stroke} />
    <path d="M16 16L19 19" {...stroke} />
  </>
);

export const PlusIcon = createIcon(
  <>
    <path d="M12 5V19" {...stroke} />
    <path d="M5 12H19" {...stroke} />
  </>
);

export const ChevronLeftIcon = createIcon(<path d="M14.5 6.5L9 12L14.5 17.5" {...stroke} />);
export const ChevronRightIcon = createIcon(<path d="M9.5 6.5L15 12L9.5 17.5" {...stroke} />);

export const BuildingIcon = createIcon(
  <>
    <path d="M6 19V7.5C6 6.67157 6.67157 6 7.5 6H16.5C17.3284 6 18 6.67157 18 7.5V19" {...stroke} />
    <path d="M9 9H9.01" {...stroke} />
    <path d="M12 9H12.01" {...stroke} />
    <path d="M15 9H15.01" {...stroke} />
    <path d="M9 12H9.01" {...stroke} />
    <path d="M12 12H12.01" {...stroke} />
    <path d="M15 12H15.01" {...stroke} />
    <path d="M10 19V16H14V19" {...stroke} />
  </>
);

export const UserIcon = createIcon(
  <>
    <circle cx="12" cy="8.5" r="3" {...stroke} />
    <path d="M6 18C6.89174 15.5714 9.11929 14 12 14C14.8807 14 17.1083 15.5714 18 18" {...stroke} />
  </>
);

export const LogoutIcon = createIcon(
  <>
    <path d="M10 5.5H7.5C6.67157 5.5 6 6.17157 6 7V17C6 17.8284 6.67157 18.5 7.5 18.5H10" {...stroke} />
    <path d="M13 15.5L16.5 12L13 8.5" {...stroke} />
    <path d="M10 12H16.5" {...stroke} />
  </>
);

export const SparklesIcon = createIcon(
  <>
    <path d="M12 5L13.3 8.7L17 10L13.3 11.3L12 15L10.7 11.3L7 10L10.7 8.7L12 5Z" {...stroke} />
    <path d="M18 4L18.5 5.5L20 6L18.5 6.5L18 8L17.5 6.5L16 6L17.5 5.5L18 4Z" {...stroke} />
    <path d="M6 14L6.6 15.9L8.5 16.5L6.6 17.1L6 19L5.4 17.1L3.5 16.5L5.4 15.9L6 14Z" {...stroke} />
  </>
);

export const ArrowTopRightIcon = createIcon(
  <>
    <path d="M8 16L16 8" {...stroke} />
    <path d="M9 8H16V15" {...stroke} />
  </>
);

export const navIconMap = {
  dashboard: DashboardIcon,
  products: ProductsIcon,
  demand: DemandIcon,
  pricing: PricingIcon,
  inventory: InventoryIcon,
  profit: ProfitIcon,
  alerts: AlertsIcon,
  datasets: DatasetsIcon,
  settings: SettingsIcon
};
