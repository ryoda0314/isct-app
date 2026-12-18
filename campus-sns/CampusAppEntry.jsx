"use client";

import dynamic from "next/dynamic";
// Include the guide styles in the entry document for both campus app routes.
// The campus application and the WebGL renderer still load on the client.
import "./views/takiPlaza.module.css";
import "./components/TakiPlazaGuideView.module.css";
import "./components/TakiPlazaModel.module.css";

const CampusApp = dynamic(() => import("./App.jsx"), { ssr: false });
export default CampusApp;
