import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from "react";

const CitiesContext = createContext();

const BASE_URL = "/api";

const initialState = {
  cities: [],
  isLoading: false,
  currentCity: {},
  error: "",
};

// API HELPER
async function apiRequest(url, options) {
  const res = await fetch(url, options);

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "API request failed");
  }

  return res.json();
}

// REDUCER
function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true, error: "" };

    case "cities/loaded":
      return {
        ...state,
        isLoading: false,
        cities: action.payload,
      };

    case "city/loaded":
      return {
        ...state,
        isLoading: false,
        currentCity: action.payload,
      };

    case "city/created":
      return {
        ...state,
        isLoading: false,
        cities: [...state.cities, action.payload],
        currentCity: action.payload,
      };

    case "city/updated":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.map((city) =>
          city.id === action.payload.id ? action.payload : city,
        ),
        currentCity: action.payload,
      };

    case "city/deleted":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.filter((city) => city.id !== action.payload),
        currentCity: {},
      };

    case "rejected":
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };

    default:
      throw new Error("Unknown action type");
  }
}

// PROVIDER
function CitiesProvider({ children }) {
  const [{ cities, isLoading, currentCity, error }, dispatch] = useReducer(
    reducer,
    initialState,
  );

  // GET ALL CITIES
  useEffect(() => {
    async function fetchCities() {
      dispatch({ type: "loading" });

      try {
        const data = await apiRequest(`${BASE_URL}/cities`);

        dispatch({
          type: "cities/loaded",
          payload: data,
        });
      } catch (err) {
        dispatch({
          type: "rejected",
          payload: err.message,
        });
      }
    }

    fetchCities();
  }, []);

  // GET ONE CITY
  const getCity = useCallback(
    async function (id) {
      if (Number(id) === currentCity.id) return;

      dispatch({ type: "loading" });

      try {
        const data = await apiRequest(`${BASE_URL}/cities/${id}`);

        dispatch({
          type: "city/loaded",
          payload: data,
        });
      } catch (err) {
        dispatch({
          type: "rejected",
          payload: err.message,
        });
      }
    },
    [currentCity.id],
  );

  // CREATE CITY
  async function createCity(newCity) {
    dispatch({ type: "loading" });

    try {
      const data = await apiRequest(`${BASE_URL}/cities`, {
        method: "POST",
        body: JSON.stringify(newCity),
        headers: {
          "Content-Type": "application/json",
        },
      });

      dispatch({
        type: "city/created",
        payload: data,
      });
    } catch (err) {
      dispatch({
        type: "rejected",
        payload: err.message,
      });
    }
  }

  // UPDATE CITY
  async function updateCity(id, updatedCity) {
    dispatch({ type: "loading" });

    try {
      const data = await apiRequest(`${BASE_URL}/cities/${id}`, {
        method: "PUT",
        body: JSON.stringify(updatedCity),
        headers: {
          "Content-Type": "application/json",
        },
      });

      dispatch({
        type: "city/updated",
        payload: data,
      });
    } catch (err) {
      dispatch({
        type: "rejected",
        payload: err.message,
      });
    }
  }

  // DELETE CITY
  async function deleteCity(id) {
    dispatch({ type: "loading" });

    try {
      await apiRequest(`${BASE_URL}/cities/${id}`, {
        method: "DELETE",
      });

      dispatch({
        type: "city/deleted",
        payload: id,
      });
    } catch (err) {
      dispatch({
        type: "rejected",
        payload: err.message,
      });
    }
  }

  return (
    <CitiesContext.Provider
      value={{
        cities,
        isLoading,
        currentCity,
        getCity,
        createCity,
        updateCity,
        deleteCity,
        error,
      }}
    >
      {children}
    </CitiesContext.Provider>
  );
}

// CUSTOM HOOK
function useCities() {
  const context = useContext(CitiesContext);

  if (context === undefined) {
    throw new Error("useCities must be used within CitiesProvider");
  }

  return context;
}

export { CitiesProvider, useCities };
