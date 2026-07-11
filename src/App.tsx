import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useRoutes } from 'react-router-dom';
import Login from './pages/Login';
import WebLayout from './layout/Layout';
import CustomersPage from './pages/Customer/Customers';
import AddEditCustomer from './pages/Customer/AddEditCustomer';
import Signup from './pages/SignUp';
import CustomerDetail from './pages/Customer/CustomerDetail';
import OrdersPage from './pages/orders/Orders';
import AddEditOrder from './pages/orders/AddEditOrder';
import OrderDetail from './pages/orders/OrderDetail';

function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [activeSection, setActiveSection] = useState("");
  const isUserLoggedIn = Boolean(localStorage.getItem("token"));

  useEffect(() => {
    const pathSection = pathname.split("/")[1];
    if (pathSection && pathSection !== activeSection) {
      setActiveSection(pathSection);
    }
  }, [pathname]);

  const routes = useRoutes([
    {
      path: "/signup",
      element: (
        isUserLoggedIn ?
          <Navigate to="/customers" replace />
          : <Signup />
      ),
    },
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
          localStorage.removeItem("token");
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
          path: "customer-detail/:id",
          element: <CustomerDetail />,
        },
        {
          path: "edit-customer/:id",
          element: <AddEditCustomer />,
        },
        {
          path: "orders",
          element: <OrdersPage />,
        },
        {
          path: "add-order",
          element: <AddEditOrder />,
        },
        {
          path: "edit-order/:id",
          element: <AddEditOrder />,
        },
        {
          path: "order-detail/:id",
          element: <OrderDetail />,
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
