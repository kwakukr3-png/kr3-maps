import { useEffect } from "react";
import { reverseGeocodeCoordinates } from "@/core/services";
import { usePosterDispatch } from "@/features/poster/ui/PosterContext";
import {
  parsePlaceMessage,
  readPlaceFromUrl,
  type ExternalPlace,
} from "@/features/location/infrastructure/externalPlace";

/** Moves the poster to a place sent in the page link or by an embedding app. */
export default function ExternalPlaceLink() {
  const { dispatch } = usePosterDispatch();

  useEffect(() => {
    const apply = ({ lat, lon }: ExternalPlace) => {
      // Same steps as picking a spot on the globe: coordinates first, then
      // the place's name once it is looked up.
      dispatch({
        type: "SET_FORM_FIELDS",
        fields: { latitude: lat.toFixed(6), longitude: lon.toFixed(6) },
      });
      void reverseGeocodeCoordinates(lat, lon)
        .then((resolved) => {
          dispatch({ type: "SELECT_LOCATION", location: { ...resolved, lat, lon } });
        })
        .catch(() => {
          // Coordinates are already set; the name stays as it was.
        });
    };

    const fromLink = readPlaceFromUrl(window.location.search);
    if (fromLink) apply(fromLink);

    const onMessage = (event: MessageEvent) => {
      const place = parsePlaceMessage(event.data);
      if (place) apply(place);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [dispatch]);

  return null;
}
