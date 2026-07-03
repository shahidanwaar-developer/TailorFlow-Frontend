import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useRoutes } from 'react-router-dom';
import Login from './pages/Login';
import WebLayout from './layout/Layout';
import CustomersPage from './pages/Customers';
import AddEditCustomer from './pages/AddEditCustomer';

function App() {
  const navigate = useNavigate();
  const {pathname} = useLocation();
  const [activeSection, setActiveSection] = useState("");
  const isUserLoggedIn = Boolean(localStorage.getItem("admin_email"));

  useEffect(() => {
    const pathSection = pathname.split("/")[1];
    if (pathSection && pathSection !== activeSection) {
      setActiveSection(pathSection);
    }
  }, [pathname]);

  const routes = useRoutes([
    {
      path: "/login",
      element: (
        isUserLoggedIn ?
          <Navigate to="/customers" replace />
          :
          <Login
            onLogin={() => {
              navigate("/customers");
            }}
          />
      ),
    },

    {
      element: isUserLoggedIn ? <WebLayout
        activeSection={activeSection}
        onSectionChange={(section) => {
          console.log("section: ", section);
          
          setActiveSection(section);
          navigate(`/${section}`);
        }}
        onLogout={() => {
          localStorage.removeItem("admin_email");
          navigate("/login");
        }}
      />
        : <Navigate to="/login" replace />,
      children: [
        {
          path: "dashboard",
          element: <>Dashboard Page</>,
        },
        {
          path: "customers",
          element: <CustomersPage />,
        },
        {
          path: "add-customer",
          element: <AddEditCustomer />,
        },
        {
          path: "edit-customer/:id",
          element: <AddEditCustomer mode="edit" />,
        },
        {
          path: "orders",
          element: <>Orders Page</>,
        },
        {
          path: "add-order",
          element: <>Add Order Page</>,
        },
        {
          path: "profile",
          element: <>Profile Page</>,
        },
      ],
    },

    {
      path: "*",
      element: <Navigate to="/login" replace />,
    },
  ]);

  return routes;
}

export default App
