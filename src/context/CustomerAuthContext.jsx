
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import { auth, db } from "../firebase";

const CustomerAuthContext = createContext(null);

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [customerProfile, setCustomerProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        setLoading(true);
        setProfileError("");

        if (!firebaseUser) {
          setCustomer(null);
          setCustomerProfile(null);
          setLoading(false);
          return;
        }

        setCustomer(firebaseUser);

        try {
          const customerRef = doc(
            db,
            "customers",
            firebaseUser.uid
          );

          const customerSnapshot = await getDoc(customerRef);

          if (!customerSnapshot.exists()) {
            setCustomerProfile(null);
            setLoading(false);
            return;
          }

          const profile = {
            uid: customerSnapshot.id,
            ...customerSnapshot.data(),
          };

          if (profile.role !== "customer") {
            setCustomerProfile(null);
            setProfileError("This account is not a customer account.");
            setLoading(false);
            return;
          }

          if (String(profile.status || "").toLowerCase() !== "active") {
            setCustomerProfile(null);
            setProfileError("Your customer account is inactive.");
            setLoading(false);
            return;
          }

          setCustomerProfile(profile);
        } catch (error) {
          console.error(
            "Error loading customer profile:",
            error
          );

          setCustomerProfile(null);
          setProfileError(
            "Unable to load your customer profile."
          );
        } finally {
          setLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  const logoutCustomer = async () => {
    try {
      await signOut(auth);
      setCustomer(null);
      setCustomerProfile(null);
      setProfileError("");
    } catch (error) {
      console.error("Customer logout error:", error);
      throw error;
    }
  };

  const isCustomer =
    customerProfile?.role === "customer";

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        customerProfile,
        loading,
        profileError,
        isCustomer,
        logoutCustomer,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const context = useContext(CustomerAuthContext);

  if (!context) {
    throw new Error(
      "useCustomerAuth must be used inside CustomerAuthProvider."
    );
  }

  return context;
}
