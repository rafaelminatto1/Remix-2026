/**
 * useAddressAutocomplete — Hook para autocomplete de endereço com Google Places
 *
 * Uso:
 *   const { ref, loading, error } = useAddressAutocomplete({
 *     onSelect: (addr) => {
 *       setValue('street', addr.street ?? '');
 *       setValue('city', addr.city ?? '');
 *       // ...
 *     }
 *   });
 *   <input ref={ref} ... />
 */

import { useEffect, useRef, useState } from "react";
import { initAddressAutocomplete, mapsAvailable, type ParsedAddress } from "../lib/maps";

interface Options {
  onSelect: (address: Partial<ParsedAddress>) => void;
  disabled?: boolean;
}

export function useAddressAutocomplete({ onSelect, disabled }: Options) {
  const ref = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!mapsAvailable || disabled || !ref.current) return;

    setLoading(true);
    let cleanup: (() => void) | null = null;

    initAddressAutocomplete(ref.current, onSelect)
      .then((c) => {
        cleanup = c;
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    return () => {
      cleanup?.();
    };
  }, [disabled, onSelect]);

  return { ref, loading, error, available: mapsAvailable };
}
