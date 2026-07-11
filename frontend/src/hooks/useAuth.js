import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { setCredentials } from "../store/slices/authSlice.js";

export function useAuthBootstrap() {
  const dispatch = useDispatch();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function bootstrap() {
      try {
        const { data } = await axios.post("/api/auth/refresh", {}, { withCredentials: true });
        const meRes = await axios.get("/api/auth/me", {
          headers: { Authorization: `Bearer ${data.accessToken}` },
          withCredentials: true,
        });
        dispatch(setCredentials({ user: meRes.data.user, accessToken: data.accessToken }));
      } catch {
        // no valid session — user needs to log in
      } finally {
        setReady(true);
      }
    }
    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ready;
}
