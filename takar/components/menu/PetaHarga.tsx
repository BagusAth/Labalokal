"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { formatRupiah } from "@/lib/formatRupiah";
import type { HargaPembanding } from "@/lib/data/harga-pembanding";

interface Props {
  daftar: HargaPembanding[];
  dipilih: string | null;
  pilih: (id: string) => void;
}

export default function PetaHarga({ daftar, dipilih, pilih }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  const penanda = useRef(new Map<string, L.Marker>());
  const peta = useRef<L.Map | null>(null);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    if (!wadah.current) return;
    const map = L.map(wadah.current, { scrollWheelZoom: false, maxZoom: 19 });
    peta.current = map;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).on("tileerror", () => setGagal(true)).on("tileload", () => setGagal(false)).addTo(map);
    const bounds = L.latLngBounds(daftar.map((item) => item.titik));
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(bounds, { padding: [52, 48], maxZoom: 19, animate: false });
    };
    fit();
    const markers = penanda.current;
    for (const item of daftar) {
      const label = document.createElement("span");
      label.className = "harga-pin";
      label.textContent = formatRupiah(item.harga);
      const marker = L.marker(item.titik, {
        title: item.warung, alt: item.warung + ", " + label.textContent,
        icon: L.divIcon({ html: label, className: "harga-marker", iconSize: [86, 40], iconAnchor: [43, 40] }),
      }).addTo(map);
      marker.getElement()?.setAttribute("aria-label", item.warung + ", " + label.textContent);
      markers.set(item.sumber, marker);
      marker.on("click", () => pilih(item.sumber));
    }
    const observer = new ResizeObserver(fit);
    observer.observe(wadah.current);
    return () => { observer.disconnect(); markers.clear(); map.remove(); peta.current = null; };
  }, [daftar, pilih]);

  useEffect(() => {
    const item = daftar.find((row) => row.sumber === dipilih);
    for (const [id, marker] of penanda.current) {
      const aktif = id === dipilih;
      marker.getElement()?.setAttribute("aria-pressed", String(aktif));
      marker.setZIndexOffset(aktif ? 1000 : 0);
    }
    if (item) peta.current?.panInside(item.titik, { paddingTopLeft: [46, 44], paddingBottomRight: [46, 12], animate: false });
  }, [dipilih, daftar]);

  return <>
    <div ref={wadah} role="region" aria-label="Peta lokasi dan harga warung" className="peta-harga" />
    {gagal && <p className="mt-2 text-sm" role="status">Sebagian peta belum termuat. Harga dan lokasi tersedia di daftar warung.</p>}
  </>;
}
