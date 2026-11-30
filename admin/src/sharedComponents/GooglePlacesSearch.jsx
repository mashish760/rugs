 
import React, { useState, useEffect } from "react";
import { Autocomplete } from "@react-google-maps/api";
import { env, GOOGLE_API_KEY, ShowToaster } from "../constant";
import { useGoogleMaps } from "../provider/GoogleMapProvider";

const LocationSearch = ({ val, onSelectLocation }) => {
  const isLoaded = useGoogleMaps();
  const [autocomplete, setAutocomplete] = useState(null);
  const [inputValue, setInputValue] = useState(val || "");

  useEffect(() => {
    if (isGoogleMapsLink(inputValue)) {
      fetchLocationFromLink(inputValue);
    }
  }, [inputValue]);

  const extractLatLngFromUrl = (url) => {
    const decodedUrl = decodeURIComponent(url); // Decode URL to handle %2C
    const qRegex = /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/; // Matches ?q=lat,lng
    const atRegex = /@(-?\d+\.\d+),(-?\d+\.\d+)/; // Matches @lat,lng

    let match = decodedUrl.match(qRegex) || decodedUrl.match(atRegex);

    return match
      ? { lat: parseFloat(match[1]), lng: parseFloat(match[2]) }
      : null;
  };

  const isGoogleMapsLink = (text) => {
    const googleMapsRegex =
      /(https?:\/\/)?(www\.)?(google\.com\/maps|goo\.gl\/maps)/;
    const isLink =
      text?.startsWith("http://") ||
      text?.includes("www.") ||
      text?.startsWith("https://");

    if (isLink && !googleMapsRegex.test(text)) {
      ShowToaster(3, "Please paste a valid Google Maps link");
      setInputValue(""); // Clear the input only if it's an invalid link
      return false;
    } else if (isLink && googleMapsRegex.test(text)) {
      return true;
    } else {
      return false;
    }
  };

  const fetchLocationFromLink = async (url) => {
    const coords = extractLatLngFromUrl(url);
    if (!coords) return;

    const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${coords.lat},${coords.lng}&key=${GOOGLE_API_KEY}`;

    try {
      const response = await fetch(geocodeUrl);
      const data = await response?.json();
      if (data?.status === "OK" && data.results.length > 0) {
        const address = data?.results[0].formatted_address;
        setInputValue(address);
        onSelectLocation({
          latitude: coords.lat,
          longitude: coords.lng,
          address: address,
        });
      }
    } catch (error) {
      console.error("Geocoding API Error:", error);
    }
  };

  const handleLoad = (autoC) => {
    setAutocomplete(autoC);
  };

  const handlePlaceSelect = () => {
    if (!autocomplete) return;

    const place = autocomplete.getPlace();
    if (!place || !place.geometry) {
      console.log("Invalid place data:", place);
      return;
    }

    const locationData = {
      latitude: place.geometry.location.lat(),
      longitude: place.geometry.location.lng(),
      address: place.formatted_address || place.name,
    };

    onSelectLocation(locationData);
    setInputValue(place.formatted_address || place.name);
  };

  const getCountryRestriction = () => (env === "uat" ? "IN" : "AE");

  if (!isLoaded) return <p>Loading Google Maps...</p>;

  return (
    <Autocomplete
      className="w-full"
      onLoad={handleLoad}
      onPlaceChanged={handlePlaceSelect}
      options={{
        componentRestrictions: { country: getCountryRestriction() },
        types: ["geocode"],
      }}
    >
      <input
        type="text"
        value={inputValue}
        onChange={(e) => {
          onSelectLocation({
            latitude: "",
            longitude: "",
            address: "",
          });
          setInputValue(e.target.value);
        }}
        placeholder="Search location or paste Google Maps link"
        className="bg-base py-[10px] px-3 rounded-r-[4px]"
        style={{
          width: "100%",
          border: "none",
          outline: "none",
          boxShadow: "none",
        }}
      />
    </Autocomplete>
  );
};

export default LocationSearch;
