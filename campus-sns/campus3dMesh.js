// 手で足した構造物（campus3dFeatures.js）を、3Dレイヤー（campus3dLayer.js）で描く三角形にする。
// 位置はメルカトル座標の「キャンパスの中心からの差 × MERC_SCALE」と標高(m)。float32 でも桁が落ちないように中心からの差で持つ
import earcut from "earcut";
import { addDistrictDetails, westSixScreen } from "./campus3dDistricts.js";
import { stampDining } from "./campus3dTsubameFinish.js";
import { westWindowLook } from "./campus3dWestGlazing.js";
import { entryPiece } from "./campus3dWestEntryMesh.js";
import { longStairRail,eightStoneJoint } from "./campus3dWestPassageMesh.js";
import { upperBridge } from "./campus3dWestBridgeMesh.js";
import { eightCanopy, eightGlass, eightPost } from "./campus3dWestEight.js";
import { plazaFixture, plazaTreePit, warningPlinth } from "./campus3dTsubameGabion.js";
import { clubWestFacade } from "./campus3dCircle2West.js";
import { courtGuideColor, courtStand, forecourtFixtures } from "./campus3dTsubameForecourt.js";
import { ishikawadaiThree, i3Vestibule, westCourtPaving } from "./campus3dIshikawadaiThree.js";
import { cherryBed } from "./campus3dIshikawadaiCherryBed.js";
import { vergeRim } from "./campus3dVergePits.js";
import { upperWalkHeight } from "./campus3dSouthWalk.js";
import { avenueGrate, brightRail, railPost, railShoe, workshopHandrail } from "./campus3dSouthWalkMetal.js";
import { fitsI1, i1Flight, i1PavedRamp } from "./campus3dIshikawadaiPlan.js";
import { I1_STONE } from "./campus3dIshikawadaiOneMaterials.js";
import { ishikawadaiOne, ishikawadaiRamp, i1RampRail } from "./campus3dIshikawadai.js";
import { i1Galleries } from "./campus3dIshikawadaiSides.js";
import { ishikawadaiFour } from "./campus3dIshikawadaiFour.js";
import { serviceOne } from "./campus3dIshikawadaiRoad.js";
import { ishikawadaiNine } from "./campus3dIshikawadaiNine.js";
import { residences } from "./campus3dIshikawadaiResidences.js";
import { houseServices } from "./campus3dIshikawadaiHouseServices.js";
import { familyId, singleId } from "./campus3dIshikawadaiResidencePlan.js";
import { fiveExterior } from "./campus3dIshikawadaiFive.js";
import { eightFront } from "./campus3dIshikawadaiEightFront.js";
import { eightLobby } from "./campus3dIshikawadaiEightLobby.js";
import { eightSteps } from "./campus3dIshikawadaiEightSteps.js";
import { SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";
import { sevenBuilding } from "./campus3dIshikawadaiSeven.js";
import { southLecture } from "./campus3dSouthLecture.js";
import { southFive } from "./campus3dSouthFive.js";
import { gateSockets } from "./campus3dIshikawadaiSevenGate.js";
import { gateBoard } from "./campus3dIshikawadaiGateBoards.js";
import { storeYard } from "./campus3dSouthStoreYard.js";
import { storeFront } from "./campus3dSouthStoreFront.js";
import { storeCanopy } from "./campus3dSouthStoreCanopy.js";
import { storeUpperWall,storeUpperSash } from "./campus3dSouthStoreUpper.js";
import { serviceFace,serviceSash } from "./campus3dSouthWorkshopRear.js";
import { westUpper,westSash,westCurtain } from "./campus3dSouthWest.js";
import { storeSign } from "./campus3dSouthStoreSigns.js";
import { storeArcade } from "./campus3dSouthStoreArcade.js";
import { northFlight } from "./campus3dSouthSteps.js";
import { northFacade,northPiece,northLandingGuard,storeSouthSide } from "./campus3dSouthApproach.js";
import { workshopPiece } from "./campus3dSouthWorkshop.js";
import { steelStair } from "./campus3dSouthCircleFire.js";
import { districtFront } from "./campus3dSouthDistrict.js";
import { labTreads } from "./campus3dSouthLabStairs.js";
import { laneModel } from "./campus3dSouthLaneFurniture.js";
import { exteriorStair } from "./campus3dSouthSevenSteel.js";
import { circlePiloti,circleShaft } from "./campus3dSouthCircle.js";
import { coopFacade,coopCanopy,coopMeter } from "./campus3dSouthCoop.js";
import { collectionBox } from "./campus3dSouthCircleBin.js";
import { westShelter,westPost,screenWall } from "./campus3dSouthCircleShelter.js";
import { laneFacade,laneEave,laneUpper,lanePipe } from "./campus3dSouthCircleLane.js";
import { circleUpper,circleHead } from "./campus3dSouthCircleUpper.js";
import { coopLetter } from "./campus3dSouthCoopOffice.js";
import { coopBooth } from "./campus3dSouthCoopBooth.js";
import { coopGrate } from "./campus3dSouthGinkgo.js";
import { circleWest as circleEntry,circleRail,circleSink } from "./campus3dSouthCircleWest.js";
import { landingScreen,landingTile } from "./campus3dSouthLobby.js";
import { threeDoors } from "./campus3dSouthThreeLobby.js";
import { threeFacade, threeCanopy, threeSash, threeTreads } from "./campus3dSouthThree.js";
import { courtLamp, courtWall, courtShutter, courtReturn } from "./campus3dSouthCourt.js";
import { internationalHouse } from "./campus3dIshikawadaiHouse.js";
import { courtVestibule } from "./campus3dIshikawadaiCourtPlan.js";
import { courtBuilding, courtSash } from "./campus3dIshikawadaiCourt.js";
import { eastCourtPaving } from "./campus3dIshikawadaiTwoRamp.js";
import { courtLobby } from "./campus3dIshikawadaiLobby.js";
import { sixLobby } from "./campus3dIshikawadaiSix.js";
import { ishikawadaiLetters } from "./campus3dIshikawadaiLetters.js";
import { ishikawadaiRoof } from "./campus3dIshikawadaiRoof.js";
import { addHonkan, honkanOpenings, honkanGlass } from "./campus3dHonkan.js";
import { porchCeiling, porchPendant, porchGuides } from "./campus3dHonkanPorch.js";
import { porchSigns } from "./campus3dHonkanPorchSigns.js";
import { prepareHonkanRoofs, honkanRooftop, deckMembrane } from "./campus3dHonkanRoofs.js";
import { addTown } from "./campus3dTown.js";
import { nomiBridge } from "./campus3dNomiBridges.js";
import { addNorthGarden } from "./campus3dGarden.js";
import { guideway } from "./campus3dGuideway.js";
import { southSixShell, southSixFront, southSixRoof } from "./campus3dSouthSix.js";
import { southLabFront } from "./campus3dSouthLab.js";
import { isConcourse, concourseLightPlan } from "./campus3dConcourse.js";
import { displayEnclosure } from "./campus3dPlatform.js";
import { hospitalTexture } from "./campus3dHospital.js";
import { gateHouse } from "./campus3dGateHouse.js";
import { junctionSignal } from "./campus3dJunctionSignals.js";
import { streetFitting } from "./campus3dJunctionFurniture.js";
import { northPlate, northPot } from "./campus3dJunctionNorth.js";
import { forecourtInlays } from "./campus3dJunctionStreet.js";
import { GATE_ATLAS } from "./campus3dGatePlan.js";
import { forecourtDetail, treeBench, streetDirectory } from "./campus3dForecourt.js";
import { finish as withFinish, GLAZING, SILL_LIGHT, HEAD_LIGHT, CURTAIN, FRIT, WHITE_METAL, SOLAR, BRICK, BLOCK, CLADDING, CERAMIC, IVORY, ASHLAR, CENTENNIAL_METAL } from "./campus3dSunMaterials.js";
import polygonClipping from "polygon-clipping";
import { CAMPUS_CENTER } from "./hooks/useLocationSharing.js";
import { archTop, BOARD_BASE_DROP, BOARD_T, DECK_FASCIA, DECK_POST, WALL_CAP, WALL_IN, WALL_T, courtFillBase, basementRegions, buildingOpenings, clearGlassFace, floorHosts, cumulative, inBasement, curbWidth, overLids, railGround, signFrame, buildingRoof, buildingSoffit, roofSlab, clipHalf, offsetRingBy, densify, edgeOpen, isOpenStairs, lerpAlong, offsetLine, pointInRing, prepareBridge, preparePaving, prepareSurveyGround, pavingSubgrade, ringArea, roofPieces, roofRisers, shellGeom, stairSteps, stairsOpening, stripDistance, terraceLid, toLngLat, toXY, treeBedRing, vertexElevations, lngOfX, latOfY } from "./campus3dFeatures.js";
import { SURFACE_KINDS, SURFACE_ORDER, lineBars, paintFeatures, steppingStoneRings, surfaceColor } from "./campus3dPaint.js";
import { westSixShoulder } from "./campus3dPortal.js";
import { deckUV, isDeckPlank, pavingUV } from "./campus3dPavingTiles.js";
import { metalJunction } from "./campus3dPromenadeJunction.js";
import { lawnBench } from "./campus3dLawnBench.js";
import { drawRoadHardware, junctionKerb } from "./campus3dRoadInsets.js";
import { laneGuard } from "./campus3dWestLaneMetal.js";
import { checkRiser, westStairSide } from "./campus3dWestStair.js";
import { fanStep, wingDetails } from "./campus3dWestFan.js";
import { ceilingLightPlan, floorUV } from "./campus3dFloorMaterials.js";
import { projectBookRack } from "./campus3dLibraryBooks.js";
import { addHisho } from "./campus3dHisho.js";
import { drawArcadeBlade, drawPlazaCourses, drawPlazaDirectory } from "./campus3dKuramaeCafe.js";
import { frontDeck, frontFacade } from "./campus3dFrontExterior.js";
import {stationShops} from "./campus3dStationShops.js";
import {pointACorner,deliveryPlate} from "./campus3dPointACorner.js";
import {storeHeader} from "./campus3dJunctionStore.js";
import { addDigBand, addFloor, addRoofCeiling, addRoofSlabTop, addTrack, cutFloorRegions, floorG0, roofCeilAt, roofCeiling, roofWallAt } from "./campus3dInterior.js";
import { TAKI_SHELL, shadeRoom } from "./campus3dTakiSpace.js";
import { patioFurniture } from "./campus3dTakiPatioFurniture.js";
import { patioDetails } from "./campus3dTakiPatio.js";
import { outdoorRail } from "./campus3dTakiGrandStair.js";
import { librarySpiral } from "./campus3dLibrarySpiral.js";
import { ceramicFan, wallTile, jambTile, serviceDoor } from "./campus3dLibraryCeramic.js";
import { libraryDisc } from "./campus3dLibraryDisc.js";
import { libraryBank } from "./campus3dLibraryBank.js";
import { roofLight } from "./campus3dLibraryRoofLight.js";
import { gardenStair } from "./campus3dLibraryHillStair.js";
import { readingSquare } from "./campus3dLibrarySquare.js";
import { libraryWest, libraryPlanting } from "./campus3dLibraryGarden.js";
import { libraryPorch } from "./campus3dLibraryPorch.js";
import { wingOutside } from "./campus3dLibraryWing.js";
import { pierDetail, webPaint, platePaint, lobbyHead } from "./campus3dLibraryPier.js";
import { entranceGuard, entranceStair } from "./campus3dLibraryEntranceStair.js";
import { wellScreen } from "./campus3dTakiWell.js";
import { roofCourt, hood as terraceHood } from "./campus3dLibraryRoofCourt.js";
import { lightWell, courtGlass, planks, nosing, rimGarden } from "./campus3dTakiCourt.js";
import { addRoomServices } from "./campus3dTakiLighting.js";
import { iconCells, textCells } from "./campus3dSignText.js";
import { addCourtDeck } from "./campus3dTakiDeck.js";
import { addTerraceRails, endNotice, terraceRails } from "./campus3dTakiRails.js";
import { addLectureArcade, addLectureFormwork } from "./campus3dLectureArcade.js";
import { courtEight } from "./campus3dHonkanCourt.js";
import { addBarrelSeams, addBoardForm, addFaceBrick, addFoldedScreen } from "./campus3dAuditorium.js";
import { auditoriumOpening } from "./campus3dAuditoriumPlan.js";
import { roomRange, tagRoom } from "./campus3dPublicRooms.js";
import { isReadingFloor } from "./campus3dLibraryGrid.js";
import { tagLibrary } from "./campus3dLibraryFinish.js";
import { menuUV, TSUBAME_ATLAS, tsubameMenuLayout } from "./campus3dTsubameMenu.js";
import { SHOP_PRINTS, shopFace } from "./campus3dShop.js";
import { MARKET_ART, addMarketArt } from "./campus3dMarketSigns.js";
import { marketStockCollection } from "./campus3dMarketLayer.js";
import { addTokyuExterior } from "./campus3dTokyuModels.js";
import { addShoppingFronts, addShoppingStreet } from "./campus3dShoppingStreet.js";

export const MERC_SCALE = 2 ** 20;
const DEG = Math.PI / 180;
const mercX = (lng) => (lng + 180) / 360;
const mercY = (lat) => {
  const s = Math.sin(lat * DEG);
  return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
};
export const ORIGIN = [mercX(CAMPUS_CENTER.lng), mercY(CAMPUS_CENTER.lat)];

// 平面の m 座標 → 描く座標の x, y（標高 z はそのまま m）
export function worldOf(xy) {
  const [lng, lat] = toLngLat(xy);
  return [(mercX(lng) - ORIGIN[0]) * MERC_SCALE, (mercY(lat) - ORIGIN[1]) * MERC_SCALE];
}
// worldOf と同じ計算を x・y 1 つずつ（配列を作らない。Mesh.vert が頂点ごとに使う：毎秒作り直す発車標・扉などの形で、スマホで歩いた
// 150 秒に 1.7 GB の一時的な物を作っていた。2026-11-28）
export const worldX = (x) => (mercX(lngOfX(x)) - ORIGIN[0]) * MERC_SCALE;
export const worldY = (y) => (mercY(latOfY(y)) - ORIGIN[1]) * MERC_SCALE;

const rgba = (hex, a = 1) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, a];
};
const mix = (a, b, t) => [0, 1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t);
const SHOP_LIGHT = [0.96, 0.95, 0.91, 0.5]; // 店の明かりのくり抜き（glow）の天井・壁
const SHOP_FLOOR = [0.84, 0.83, 0.8, 0.5]; // 同じく床

// 3Dで足す構造物の色（建物と同じ光の当て方で、側面は暗くなる）
const COLORS = {
  light: {
    wall: "#dfe4e9", deckSide: "#d3dbe3", railing: "#c3ccd5", pier: "#c9d2db", ceiling: "#d5dce3", stairs: "#eceff2", bridgeDeck: "#b5b3ae", // 橋の木の床：上から光が当たって明るくなるぶん、路面の木の床（#bab8b3）より少し暗く
    // 階段の材質（material）：木（Taki Plaza の明かり取りの大階段＝雨にさらされた灰色がかった木）・石
    // 木（葉は形の種類ごと）・生け垣・屋上の緑・ガラス（下は暗く、上は空を映して明るく）と窓の桟・緑の屋上の軒
    trunk: "#6e5f52", leafBroad: "#6a8c48", leafRound: "#5c8040", leafGinkgo: "#a3b24e", leafConifer: "#45653e", hedge: "#5d7d42",
    roofGreen: "#7a9556", glassLo: "#5b6f7e", glassHi: "#a2b6c4", mullion: "#3b434a", eaveDark: "#4b4f54",
    stairsWood: "#ada392", stairsStone: "#c9c6bf", stairsBrick: "#68655f", // 階段の材質：木・石・れんが（灰色の炻器質れんが）
    stairsOak: "#a8835f", stairsNose: "#a3a8ac", // オークの段とステンレスの鼻の帯（2026-11-12、写真 S__47366149 の踏面の色 (148,122,103)〜(131,96,66)）
    stairsGranite: "#b7a49e", stairsGraniteRiser: "#6b3b34", stairsConcrete: "#b3b4b0", stairsLine: "#85898d", // 御影石の段（桃色がかった灰の踏面・赤茶の蹴上げ）・コンクリートの段・すべり止めの線（2026-11-16、動画 IMG_1382）
    stairsChecker: "#d9d9d4", stairsCheckerDark: "#7d8083", stairsCheckerMid: "#a9abaa", stairsCheckerRiser: "#c4c5c0", // 灰色と白の市松のタイルの段：明るいタイル・濃い灰・中の灰・蹴上げ（2026-11-17、西1号館の前の階段）
    // 段々の屋根（緑の屋上）：段の板（雨にさらされた灰色の木。動画の色）と、段の境目の暗い蹴上げ
    roofDeck: "#bebbb5", roofRiser: "#55524d", redRoof: "#8a4b3d",
    // 平地の壁の面（faces）：すりガラス（下・上）・扉のガラス・アルミの枠・白いれんがと目地
    frostLo: "#bccac7", frostHi: "#dce4e2", doorGlass: "#46535d", frame: "#9ba3aa", brick: "#e3e0d9", brickLine: "#cdc8bf",
    // 建物の窓（windows）：奥の暗いガラス・見込みの影・格子・扉の板・小さなひさし（下・上）
    winDark: "#2c3238", winReveal: "#9a9fa4", grille: "#8d949b", doorPanel: "#e9eaea", canopy: "#3d4247", canopyTop: "#6b7076",
    // 建物の材質（material）：ステンレスの筒（vaults。空を映す横向きは明るく、地面を映す下向きは暗い）とパネルの目地・さびた鉄・
    // 穴あきの金属板・鉄骨の外階段（白く塗った鋼）・格子の床
    steelHi: "#c9cdd2", steelLo: "#5e646b", steelLine: "#4c5258", rust: "#7b4c33", perforated: "#b7bcc1", frameSteel: "#d0d4d8", grating: "#5b6168",
    dome: "#eef1f3", // 屋根の丸い天窓（乳白色）
    // 信号機（柱・灯の箱・消えた灯・点いた赤と青）・ガードパイプ・壁の文字（ステンレス）
    signalPole: "#5c5650", signalBox: "#3e4145", signalOff: "#4d5257", lampRed: "#ff3a2c", lampGreen: "#12d48a", rail: "#d2d6da", letter: "#c4c9ce",
    // 太陽光パネル（屋根・ルーバーの南の面）とその目地・屋根のふちの笠木・アルミのルーバー・白い鋼の柱・ガラスの手すり
    solar: "#4d5b70", solarLine: "#97a2b2", parapet: "#dfe3e6", fin: "#d3d8dc", member: "#f1f2f3", glassRail: "#b9cdd6", fritWhite: "#e8edf0",
    // 建物の材質のこげ茶のれんが・白っぽい石（ガラスの手すりの下の縁石も）・壁面緑化（植物で覆った壁）
    darkBrick: "#5e4b44", stone: "#d8d2c5", greenWall: "#64824a", redPanel: "#c23b33", // 赤い板（日よけ・屋上の看板の塔）
    concrete: "#a9a8a3", // 打ち放しのコンクリート
    glazed: "#e2e0da", glazedGray: "#8f918f", // 白い施釉れんが（附属図書館の東の箱・ねじれた面）と、まざる灰色のれんが
    soffitWood: "#f4d3a2", // 薄い屋根の裏の木の板（正門わきのガラスの建物。下向きで光が当たらないぶん明るめ）
    soffitWhite: "#efeee9", // 白い天井のひさしの裏（西5号館の 2 階の通路の上。下向きで光が当たらないぶん明るめ）
    shrub1: "#6f8f45", shrub2: "#8fa552", shrub3: "#55743a", shrub4: "#8a6a4a", // 植え込みの低木（shrubs）：黄緑・明るい緑・濃い緑・赤み
    // 格子のスクリーン（trellis）の鋼・プランター・つる草（3 色）、看板の印（マクドナルドの黄・東急の赤）
    trellis: "#5d6268", planter: "#8e8f8a", vine1: "#5e7c38", vine2: "#7a9142", vine3: "#a7a04a", mcdYellow: "#ffbc0d", tokyuRed: "#e84a2e",
    // 看板：ステンレスの箱（面・側面）と暗い文字、白い板と薄い灰色の文字
    signFace: "#d4d9dd", signSide: "#a9b0b6", signText: "#30353a", plateFace: "#f3f4f5", plateText: "#c3c8cd", signDark: "#26282b", // 黒い板（店の看板）
    signSwoosh: "#f5f7f9", plateSwoosh: "#dce0e4", // 校章のまん中の明るい帯
    // 青さびのブロンズの銘板（bronze：東工大時代の正門の「東京工業大學」）：面・側面・浮き出た字の上の面・字のふち（すれて明るい）・さびの流れ
    verdigris: "#7c938a", verdigrisSide: "#55655e", bronzeInk: "#2a302e", bronzeEdge: "#5f6f66", verdigrisStreak: "#9fb3a9",
    noticeGreen: "#4fa83e", // お知らせの看板（notice）の緑の帯
    sevenOrange: "#f2811d", sevenGreen: "#008a45", sevenRed: "#e3222b", sevenLamp: "#ff9a3c", // セブン-イレブンの帯と印・立て看板の灯
    hazardYellow: "#efc02a", hazardBlack: "#26262a", // 黄色と黒の縞（看板の hazard）
    clearGlass: "#eef3f5", // 透明なガラス（panels の clear）：明るい店の中に重ねて白く光って見える色
    // ウッドデッキの縁（木の板・奥の暗いすき間・灰色の束）・クロスの柵（亜鉛めっきの鋼）・ベンチの木・サクラの幹と葉
    deckFace: "#8f8478", deckGap: "#3b3833", deckPost: "#9a9c9a", xbrace: "#a7adb2", benchWood: "#8a7766",
    barkCherry: "#4b4039", leafCherry: "#7f8f4f", leafPalm: "#5a7a3c", // シュロの葉
    // 金網の柵：菱形金網（亜鉛めっきの明るい枠と針金）・溶接の格子の網（濃い灰色の枠と針金）
    chainFrame: "#aeb3b6", chainWire: "#c4c7c9", meshFrame: "#5d636b", meshWire: "#80868c",
    creamFace: "#efe4c4", creamSide: "#d6c9a4", // クリーム色の看板（cream）
    granite: "#a8a3a2", // 灰色の御影石（本館の車寄せ。濃淡と紫がかった石のまざる灰色）
    graniteDark: "#6e6865", // 暗い御影石（panels の granite。本館の腰の石）
    tile: "#e6e1d5", // クリーム色がかった白いタイル張りの壁（本館）
    terracotta: "#b06c4a", // 赤茶の塗り壁（地球生命研究所棟の南の小屋）
    bronze: "#6f604a", // ブロンズ（銅像の灰色がかった茶。手島精一像）
    taupe: "#a39588", // 灰色がかった茶のタイル張りの壁（西7号館。2026-11-16）
    yellow: "#e9b417", charcoal: "#3b3e42", // 黄色く塗った鉄・黒に近い灰色の鉄骨（大岡山駅前の CENTURY 21。2026-11-18、ユーザーの写真 S__47587336）
    beige: "#d8cdaf", // ベージュの二丁掛けのタイル張りの壁（西1号館の前の階段。2026-11-17、動画 IMG_1382 の日の当たらない面 (205,195,170)）
    rose: "#bda8a1", // 桃色がかったベージュのパネルの壁（サークル棟2。2026-11-16、写真 amap・動画 IMG_1375 の日の当たる壁 (198,184,178)）
    blueMat: "#2f55a8", // 青い塗装の板（本館の西の面の自販機。2026-11-16、ユーザーの動画 IMG_1381）
    redBrick: "#86503f", // 赤れんがの板（panels の brick。70周年記念講堂の入口のわき）
    bridgeTile: "#9a5f4e", // 橋の赤茶の床タイル（surface "redtile"。西3号館の 3 階の玄関へ渡る橋）
  },
  dark: {
    wall: "#353d47", deckSide: "#2c333c", railing: "#4a5460", pier: "#2a3139", ceiling: "#20252c", stairs: "#3b424c", bridgeDeck: "#44423d",
    stairsWood: "#3a3631", stairsStone: "#46474b", stairsBrick: "#34353a",
    stairsOak: "#40342a", stairsNose: "#5a5f64",
    stairsGranite: "#46403f", stairsGraniteRiser: "#34231f", stairsConcrete: "#41454b", stairsLine: "#565a60",
    stairsChecker: "#4b4c4c", stairsCheckerDark: "#2c2e30", stairsCheckerMid: "#3b3d3e", stairsCheckerRiser: "#434442",
    trunk: "#26211d", leafBroad: "#1e2a1a", leafRound: "#1b2619", leafGinkgo: "#2f3420", leafConifer: "#162016", hedge: "#1b2617",
    roofGreen: "#222c1d", glassLo: "#7d6a47", glassHi: "#a88f5e", mullion: "#15191d", eaveDark: "#1a1c1f",
    roofDeck: "#34322e", roofRiser: "#17181a", redRoof: "#3b2621",
    frostLo: "#857659", frostHi: "#9c8b68", doorGlass: "#6b5a3c", frame: "#1f2328", brick: "#383b40", brickLine: "#2b2e32",
    winDark: "#0e1012", winReveal: "#24272b", grille: "#30353a", doorPanel: "#3f454c", canopy: "#141619", canopyTop: "#25282c",
    steelHi: "#4b525c", steelLo: "#22272e", steelLine: "#171a1f", rust: "#2f231c", perforated: "#3a4048", frameSteel: "#414953", grating: "#1c2025",
    dome: "#59616b",
    signalPole: "#2a2826", signalBox: "#1b1d20", signalOff: "#24272a", lampRed: "#ff4a36", lampGreen: "#23f0a0", rail: "#5a6168", letter: "#6c737b",
    solar: "#151a24", solarLine: "#2c333d", parapet: "#4a525c", fin: "#4b535d", member: "#5d656f", glassRail: "#3d4e57", fritWhite: "#9a8c70",
    darkBrick: "#2a2320", stone: "#4f4c46", greenWall: "#1d2a18", redPanel: "#5a1f1b", concrete: "#3f4043", glazed: "#4a4d52", glazedGray: "#303236", soffitWood: "#4a3a2a", soffitWhite: "#c9c7bf",
    shrub1: "#1e2a18", shrub2: "#26301b", shrub3: "#18231a", shrub4: "#2a221b",
    trellis: "#26292c", planter: "#323331", vine1: "#1d2814", vine2: "#253019", vine3: "#33321a", mcdYellow: "#6b5208", tokyuRed: "#5c1f15",
    signFace: "#4a5159", signSide: "#353b42", signText: "#15181b", plateFace: "#5a6168", plateText: "#454b52", signDark: "#101113",
    signSwoosh: "#6c747d", plateSwoosh: "#50575e",
    verdigris: "#2c3532", verdigrisSide: "#202725", bronzeInk: "#111413", bronzeEdge: "#242c28", verdigrisStreak: "#37423d",
    noticeGreen: "#21401c",
    sevenOrange: "#6b3a0e", sevenGreen: "#0b3d22", sevenRed: "#5e1416", sevenLamp: "#ffb060",
    hazardYellow: "#5c4a10", hazardBlack: "#0d0d0f",
    clearGlass: "#c3c9cc", // 夜も明るい（店の明かりがガラス越しに見える）
    deckFace: "#34312d", deckGap: "#121110", deckPost: "#3a3c3d", xbrace: "#454b51", benchWood: "#302a25",
    barkCherry: "#1d1916", leafCherry: "#20291a", leafPalm: "#1b2617",
    chainFrame: "#454b51", chainWire: "#50565c", meshFrame: "#2a2f35", meshWire: "#30353b",
    creamFace: "#5a5446", creamSide: "#403b30",
    granite: "#403d3d", graniteDark: "#2d2a29", redBrick: "#3a241e", tile: "#4d4b46", terracotta: "#40281d",
    bridgeTile: "#3b2924", bronze: "#2a251e", taupe: "#3e3934", blueMat: "#16233f", rose: "#413838", beige: "#48443b", yellow: "#5e4a12", charcoal: "#1b1d20",
  },
};

// 建物の材質（material）の色の名前
const MATERIAL_COLOR = { rust: "rust", perforated: "perforated", steel: "steelHi", darkbrick: "darkBrick", stone: "stone", green: "greenWall", red: "redPanel", concrete: "concrete", glazed: "glazed", granite: "granite", tile: "tile", brick: "redBrick", terracotta: "terracotta", darkgranite: "graniteDark", bronze: "bronze", taupe: "taupe", blue: "blueMat", rose: "rose", beige: "beige", yellow: "yellow", charcoal: "charcoal" };
// 壁に沿って連続させる画像と、その1枚分の幅・高さ（m）。
const WALL_BONDS = {
  ochreRunning: ["ochreBrick", 1.6, 1.16],
  ivoryStackTile: ["ivoryStackTile", 0.8, 0.4],
  sandStackTile: ["sandStackTile", 0.8, 0.4],
};

// 三角形の並び（位置・法線・色）。電車（campus3dTrains.js）も使う
// 頂点の詰め方（2026-11-17。スマホで地図が開けなくなった：本番で三角形 320 万枚、頂点 384 MB、作る途中の JS のメモリ +1 GB）：
// ・頂点は、ふつうの配列（数 1 つ 8 バイト＋あとで写し）にためず、はじめから型つきの配列にじかに書く（足りなくなったら広げる）
// ・setMeshPacking(true)（アプリ。CampusMap3D）のあいだに作った Mesh は、法線を Int8（×127）・色を Uint8（×255）に詰める
//   （頂点 40 → 19 バイト。描く側 campus3dLayer は配列の型を見て読む）。位置は小数のまま（世界の座標は 1 バイトでは足りない）。
//   色のアルファは「0.75 より小さい＝光を受けない色」の印にも使うが、0.5 → 128/255 で印は変わらない
// ・既定（テスト・Node）は今までどおり全部 Float32
// 中身は this.s（{ n 頂点の数, cap 容量, pos, nrm, col }）に置く：Object.create(m) で作った包み（addBuilding などが vert を差しかえて使う）
// からも同じ入れ物に書くため（this.n++ のように this にじかに書くと、包みだけの数になって頂点が消える）。外から読むのは result() の結果だけに
const packN = (v) => (v >= 1 ? 127 : v <= -1 ? -127 : Math.round(v * 127) || 0);
let MESH_PACKED = false;
export const setMeshPacking = (on) => {
  MESH_PACKED = !!on;
};
export class Mesh {
  constructor(daylightAt = null) {
    this.daylightAt = daylightAt;
    this.packed = MESH_PACKED;
    this.s = { n: 0, cap: 0, pos: null, nrm: null, col: null };
  }

  grow(need) {
    const s = this.s;
    // 小さいうちは 2 倍、大きくなったら 1.5 倍ずつ（広げるときの余りを小さく）
    const cap = Math.max(need, 256, Math.ceil(s.cap * (s.cap > 1 << 19 ? 1.5 : 2)));
    const pos = new Float32Array(cap * 3);
    const nrm = this.packed ? new Int8Array(cap * 3) : new Float32Array(cap * 3);
    const col = this.packed ? new Uint8ClampedArray(cap * 4) : new Float32Array(cap * 4);
    if (s.n) {
      pos.set(s.pos.subarray(0, s.n * 3));
      nrm.set(s.nrm.subarray(0, s.n * 3));
      col.set(s.col.subarray(0, s.n * 4));
    }
    s.pos = pos;
    s.nrm = nrm;
    s.col = col;
    s.cap = cap;
  }

  // xy は平面の m 座標、z は標高(m)、n は法線（東・北・上）
  vert(xy, z, n, c) {
    const s = this.s;
    if (this.daylightAt && c[3] > .99) {
      const daylight = this.daylightAt(xy,z);
      if (daylight < 1) c = [c[0]*daylight,c[1]*daylight,c[2]*daylight,c[3]];
    }
    if (s.n >= s.cap) this.grow(s.n + 1);
    const x = worldX(xy[0]), y = worldY(xy[1]);
    const i = s.n++;
    const { pos, nrm, col } = s;
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    if (this.packed) {
      // 描く側は y が南向き。Int8 は丸めないと切り捨て・あふれるので自分で丸める（色の Uint8Clamped は丸めて 0〜255 に収める）
      nrm[i * 3] = packN(n[0]);
      nrm[i * 3 + 1] = packN(-n[1]);
      nrm[i * 3 + 2] = packN(n[2]);
      col[i * 4] = c[0] * 255;
      col[i * 4 + 1] = c[1] * 255;
      col[i * 4 + 2] = c[2] * 255;
      col[i * 4 + 3] = c[3] * 255;
    } else {
      nrm[i * 3] = n[0];
      nrm[i * 3 + 1] = -n[1]; // 描く側は y が南向き
      nrm[i * 3 + 2] = n[2];
      col[i * 4] = c[0];
      col[i * 4 + 1] = c[1];
      col[i * 4 + 2] = c[2];
      col[i * 4 + 3] = c[3];
    }
  }

  // 四角形 [[xy, z] × 4]。n を省くと面の向きから求める（上向きにそろえる）
  quad(p, n, c) {
    let nn = n;
    if (!nn) {
      const [a, b, d] = [p[0], p[1], p[3]];
      const u = [b[0][0] - a[0][0], b[0][1] - a[0][1], b[1] - a[1]];
      const v = [d[0][0] - a[0][0], d[0][1] - a[0][1], d[1] - a[1]];
      nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(...nn) || 1;
      nn = nn.map((k) => k / l);
      if (nn[2] < 0) nn = nn.map((k) => -k);
    }
    // 0, 1, 2, 0, 2, 3 の順（並びの配列・関数を毎回作らない）
    const p0 = p[0], p1 = p[1], p2 = p[2], p3 = p[3];
    this.vert(p0[0], p0[1], nn, c);
    this.vert(p1[0], p1[1], nn, c);
    this.vert(p2[0], p2[1], nn, c);
    this.vert(p0[0], p0[1], nn, c);
    this.vert(p2[0], p2[1], nn, c);
    this.vert(p3[0], p3[1], nn, c);
  }

  // 四角形を、角ごとの色 cs（4つ）で
  quadColors(p, n, cs) {
    const p0 = p[0], p1 = p[1], p2 = p[2], p3 = p[3];
    this.vert(p0[0], p0[1], n, cs[0]);
    this.vert(p1[0], p1[1], n, cs[1]);
    this.vert(p2[0], p2[1], n, cs[2]);
    this.vert(p0[0], p0[1], n, cs[0]);
    this.vert(p2[0], p2[1], n, cs[2]);
    this.vert(p3[0], p3[1], n, cs[3]);
  }

  // 折れ線に沿った角柱。L・R は左右の線、bot・top は各点の下と上の標高
  prism(L, R, bot, top, col, { bottom = false, caps = true, topFace } = {}) {
    const n = L.length;
    for (let i = 0; i < n - 1; i++) {
      const face = [[L[i], top[i]], [R[i], top[i]], [R[i + 1], top[i + 1]], [L[i + 1], top[i + 1]]];
      if (!topFace?.(face, i)) this.quad(face, null, col.top);
      if (bottom) this.quad([[L[i], bot[i]], [R[i], bot[i]], [R[i + 1], bot[i + 1]], [L[i + 1], bot[i + 1]]], [0, 0, -1], col.bottom || col.side);
      const sideN = (A, B, sgn) => {
        const dx = B[0] - A[0];
        const dy = B[1] - A[1];
        const l = Math.hypot(dx, dy) || 1;
        return [(-dy / l) * sgn, (dx / l) * sgn, 0];
      };
      this.quad([[L[i], bot[i]], [L[i + 1], bot[i + 1]], [L[i + 1], top[i + 1]], [L[i], top[i]]], sideN(L[i], L[i + 1], 1), col.side);
      this.quad([[R[i + 1], bot[i + 1]], [R[i], bot[i]], [R[i], top[i]], [R[i + 1], top[i + 1]]], sideN(R[i], R[i + 1], -1), col.side);
    }
    if (caps && n > 1) {
      const cap = (i, j) => {
        const dx = L[i][0] - L[j][0] + R[i][0] - R[j][0];
        const dy = L[i][1] - L[j][1] + R[i][1] - R[j][1];
        const l = Math.hypot(dx, dy) || 1;
        this.quad([[L[i], bot[i]], [R[i], bot[i]], [R[i], top[i]], [L[i], top[i]]], [dx / l, dy / l, 0], col.side);
      };
      cap(0, 1);
      cap(n - 1, n - 2);
    }
  }

  // 平面の多角形（[[xy...], 穴...]）を高さ z に張る（z は数か、点 xy → 標高 の関数＝傾いた平面）
  polygon(rings, z, n, c) {
    const zf = typeof z === "function" ? z : () => z;
    const flat = [];
    const holes = [];
    rings.forEach((ring, k) => {
      const pts = ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1] ? ring.slice(0, -1) : ring;
      if (k) holes.push(flat.length / 2);
      pts.forEach((p) => flat.push(p[0], p[1]));
    });
    const idx = earcut(flat, holes, 2);
    for (const i of idx) {
      const p = [flat[i * 2], flat[i * 2 + 1]];
      this.vert(p, zf(p), n, c);
    }
  }

  result() {
    const { n, pos, nrm, col } = this.s;
    if (!n) return { pos: new Float32Array(0), nrm: this.packed ? new Int8Array(0) : new Float32Array(0), col: this.packed ? new Uint8Array(0) : new Float32Array(0), count: 0 };
    // ちょうどの長さに写す（容量の余りを持ち歩かない）。詰めた色は Uint8Array として渡す（同じメモリ）
    const c = col.slice(0, n * 4);
    return { pos: pos.slice(0, n * 3), nrm: nrm.slice(0, n * 3), col: this.packed ? new Uint8Array(c.buffer) : c, count: n };
  }
}
// 頂点を残さない入れ物（buildMesh の onlyInside）：形を作る手順はそのまま通るが、何も書かない（いつも空）
class SinkMesh extends Mesh {
  vert() {}
}

// 光のにじみ（足し算で重ねる。campus3dLayer.js の VS_GLOW）。いつも画面に向く丸（灯具・前照灯）と、地面に置く四角
// （前照灯が線路に落とす光・窓あかり）。位置は描く座標（worldOf）と標高 m
export class GlowMesh {
  constructor() {
    this.pos = [];
    this.bill = []; // 丸の角（画面の右・上へ m）、カメラへ寄せる m、画面で少なくとも何 px の半径にするか
    this.uv = []; // 明るさの形の座標と、形の種類（0 丸、1 前照灯の帯、2 窓あかりの帯）
    this.col = []; // 光の色 × 強さ
  }

  // w を中心に半径 r m の丸。pull はカメラへ寄せる m（灯具や車体の面に半分隠れないように）
  sprite(w, r, c, minPx = 0, pull = 0) {
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      this.pos.push(w[0], w[1], w[2]);
      this.bill.push(u * r, v * r, pull, minPx);
      this.uv.push(u, v, 0);
      this.col.push(c[0], c[1], c[2]);
    }
  }

  // 四角 p（[x, y, z] × 4）。uv は角ごとの形の座標、shape は形の種類
  quad(p, uv, shape, c) {
    for (const k of [0, 1, 2, 0, 2, 3]) {
      this.pos.push(p[k][0], p[k][1], p[k][2]);
      this.bill.push(0, 0, 0, 0);
      this.uv.push(uv[k][0], uv[k][1], shape);
      this.col.push(c[0], c[1], c[2]);
    }
  }

  result() {
    return { pos: new Float32Array(this.pos), bill: new Float32Array(this.bill), uv: new Float32Array(this.uv), col: new Float32Array(this.col), count: this.pos.length / 3 };
  }
}

const finite = (a) => a.every(Number.isFinite);
// 中心線から a m と b m ずらした2本の線を、左（進む向きの左）・右の順にして返す（側面の向きをそろえるため）。
// a・b は数か、点ごとの数の並び（だんだん広がる帯）
const band = (pts, a, b) => {
  if (!Array.isArray(a) && !Array.isArray(b)) return [offsetLine(pts, Math.max(a, b)), offsetLine(pts, Math.min(a, b))];
  const av = Array.isArray(a) ? a : pts.map(() => a);
  const bv = Array.isArray(b) ? b : pts.map(() => b);
  return [offsetLine(pts, av.map((v, i) => Math.max(v, bv[i]))), offsetLine(pts, av.map((v, i) => Math.min(v, bv[i])))];
};
// 中心線を細かくした点（距離 s）ごとの、帯と土台の半幅と、帯の中心のずれ（左へ m）
const halfWidths = (sl, s) => ({
  hw: s.map((v) => lerpAlong(sl.cum, sl.hwv, v)),
  hb: s.map((v) => lerpAlong(sl.cum, sl.hbv, v)),
  c: s.map((v) => lerpAlong(sl.cum, sl.cv, v)),
});

// ── 木・生け垣 ──
// 決まった並びの乱数（同じ木はいつも同じ形）
export const hashStr = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
export const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// 正二十面体（20面）と、それを1回分けた球（80面）。葉の塊に使う
const icosphere = (splits) => {
  const t = (1 + Math.sqrt(5)) / 2;
  const v = [];
  const add = (p) => {
    const l = Math.hypot(...p);
    v.push(p.map((k) => k / l));
    return v.length - 1;
  };
  [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].forEach(add);
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let s = 0; s < splits; s++) {
    const mid = new Map();
    const m = (a, b) => {
      const k = a < b ? a * 1000 + b : b * 1000 + a;
      if (!mid.has(k)) mid.set(k, add(v[a].map((x, i) => x + v[b][i])));
      return mid.get(k);
    };
    f = f.flatMap(([a, b, c]) => {
      const ab = m(a, b);
      const bc = m(b, c);
      const ca = m(c, a);
      return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]];
    });
  }
  return { v, f };
};
export const ICO1 = icosphere(1);
export const ICO0 = icosphere(0);

// 葉の塊：中心 c（[x, y, 標高]）・半径 r（[東西, 南北, 上下]）のでこぼこの楕円体。shade(標高) で色を暗くする（塊の下・木の下のほう）
export function addBlob(m, c, r, col, rnd, { lump = 0.14, shade = () => 1, sphere = ICO1 } = {}) {
  const k = sphere.v.map(() => 1 + (rnd() - 0.5) * 2 * lump);
  const P = sphere.v.map((u, i) => [c[0] + u[0] * r[0] * k[i], c[1] + u[1] * r[1] * k[i], c[2] + u[2] * r[2] * k[i]]);
  const N = sphere.v.map((u) => {
    const n = [u[0] / r[0], u[1] / r[1], u[2] / r[2]];
    const l = Math.hypot(...n) || 1;
    return n.map((q) => q / l);
  });
  const C = P.map((p) => {
    const s = shade(p[2]);
    return [col[0] * s, col[1] * s, col[2] * s, col[3]];
  });
  for (const tri of sphere.f) for (const i of tri) m.vert([P[i][0], P[i][1]], P[i][2], N[i], C[i]);
}

// 先が細くなる丸い柱（幹・枝）：a から b へ（[x, y, 標高]）、太さの半径 ra → rb
export function addLimb(m, a, b, ra, rb, col, sides = 7) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(...d) || 1;
  const w = d.map((k) => k / L);
  // w に直角な2つの向き
  const ref = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  let u = [w[1] * ref[2] - w[2] * ref[1], w[2] * ref[0] - w[0] * ref[2], w[0] * ref[1] - w[1] * ref[0]];
  const ul = Math.hypot(...u);
  u = u.map((k) => k / ul);
  const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  const at = (o, r, k) => {
    const t = (k / sides) * Math.PI * 2;
    const n = [u[0] * Math.cos(t) + v[0] * Math.sin(t), u[1] * Math.cos(t) + v[1] * Math.sin(t), u[2] * Math.cos(t) + v[2] * Math.sin(t)];
    return { p: [o[0] + n[0] * r, o[1] + n[1] * r, o[2] + n[2] * r], n };
  };
  for (let k = 0; k < sides; k++) {
    const p0 = at(a, ra, k);
    const p1 = at(a, ra, k + 1);
    const q1 = at(b, rb, k + 1);
    const q0 = at(b, rb, k);
    for (const e of [p0, p1, q1, p0, q1, q0]) m.vert([e.p[0], e.p[1]], e.p[2], e.n, col);
  }
}

// 円すい（針葉樹の葉）：底の中心 c・半径 r から、高さ h の先へ
export function addCone(m, c, r, h, col, shade, rnd, sides = 10) {
  const slope = r / h;
  const nl = Math.hypot(1, slope);
  const top = [c[0], c[1], c[2] + h];
  const rim = [];
  for (let k = 0; k < sides; k++) {
    const t = (k / sides) * Math.PI * 2;
    const rr = r * (0.9 + rnd() * 0.2);
    rim.push({ p: [c[0] + Math.cos(t) * rr, c[1] + Math.sin(t) * rr, c[2] - rnd() * 0.12 * h], n: [Math.cos(t) / nl, Math.sin(t) / nl, slope / nl] });
  }
  rim.push(rim[0]);
  const lit = (p) => {
    const s = shade(p[2]);
    return [col[0] * s, col[1] * s, col[2] * s, col[3]];
  };
  for (let k = 0; k < sides; k++) {
    const a = rim[k];
    const b = rim[k + 1];
    const tn = [(a.n[0] + b.n[0]) / 2, (a.n[1] + b.n[1]) / 2, a.n[2]];
    m.vert([a.p[0], a.p[1]], a.p[2], a.n, lit(a.p));
    m.vert([b.p[0], b.p[1]], b.p[2], b.n, lit(b.p));
    m.vert([top[0], top[1]], top[2], tn, lit(top));
    // 底（下から見える）
    m.vert([c[0], c[1]], c[2], [0, 0, -1], lit(a.p));
    m.vert([b.p[0], b.p[1]], b.p[2], [0, 0, -1], lit(b.p));
    m.vert([a.p[0], a.p[1]], a.p[2], [0, 0, -1], lit(a.p));
  }
}

// 木：幹と、形の種類ごとの葉の塊。高さ height・枝の広がり crown（直径）。葉の下のほうは暗く（木の中の影）
const TREE_LEAF = { broad: "leafBroad", round: "leafRound", ginkgo: "leafGinkgo", conifer: "leafConifer", cherry: "leafCherry", cedar: "leafConifer", palm: "leafPalm" };
// 枝の下（幹だけのところ）の高さ ÷ 木の高さ。歩くときのぶつかり（幹）にも使う
export const TREE_CLEAR = { broad: 0.32, round: 0.3, ginkgo: 0.18, conifer: 0.08, cherry: 0.34, cedar: 0.4, palm: 0.72 };
export const trunkRadius = (f) => f.trunkDiameter ? f.trunkDiameter / 2 : Math.min(0.55, Math.max(0.1, 0.022 * f.height + 0.004 * f.crown));
// 並木道のツリーサークル。中央を四角く開け、分割した金属のすのこを歩道の勾配に沿わせる。
function addTreeGrate(m, f, groundAt, bars, soil) {
  const center = toXY(f.coords[0]), half = f.grate[0] / 2;
  const hole = Math.min(half - 0.15, Math.max(half * 0.46, trunkRadius(f) + 0.13));
  const angle = f.grate[1] * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
  const at = (x, y) => [center[0] + c * x + s * y, center[1] - s * x + c * y];
  const height = groundAt(f.coords[0]);
  if (!Number.isFinite(height)) return;
  if (f.avenueGrate) return avenueGrate(m,f,height,soil);
  if (f.coopGrate) return coopGrate(m,groundAt,height,soil);
  const dx = (groundAt(toLngLat(at(half, 0))) - groundAt(toLngLat(at(-half, 0)))) / (2 * half);
  const dy = (groundAt(toLngLat(at(0, half))) - groundAt(toLngLat(at(0, -half)))) / (2 * half);
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
  const rect = (x0, y0, x1, y1, lift, color) => {
    const pts = [[x0,y0], [x1,y0], [x1,y1], [x0,y1]];
    m.quad(pts.map(([x,y]) => [at(x,y), height + dx*x + dy*y + lift]), [0,0,1], color);
  };
  rect(-half,-half,half,half,0.023,soil);
  const rim=mix(bars,soil,.36);
  for(const i of [-half,half-.043]) {
    rect(i,-half,i+.043,half,.039,rim);
    rect(-half+.043,i,half-.043,i+.043,.039,rim);
  }
  for (const [x0,x1,y0,y1] of [[-half,-hole,-half,half], [hole,half,-half,half], [-hole,hole,-half,-hole], [-hole,hole,hole,half]]) {
    const n = Math.ceil((y1-y0)/0.055), pitch = (y1-y0)/n;
    for (let k=0; k<n; k++) rect(x0+0.008,y0+k*pitch,x1-0.008,y0+(k+1)*pitch-0.014,0.032,bars);
  }
}

function addTree(m, f, groundAt, cols, tint) {
  const p = toXY(f.coords[0]);
  const g = f.w5Root ?? groundAt(f.coords[0]);
  if (!Number.isFinite(g)) return;
  const rnd = seeded(hashStr(f.id));
  const h = f.height;
  const w = f.crown;
  const kind = TREE_LEAF[f.kind] ? f.kind : "broad";
  const cb = g + h * TREE_CLEAR[kind]; // 葉の始まる高さ
  const top = g + h;
  const ch = top - cb; // 葉の高さ
  const leaf = tint(rgba(cols[TREE_LEAF[kind]]));
  const bark = tint(rgba(cols[kind === "cherry" ? "barkCherry" : "trunk"]));
  const shade = (z) => 0.62 + 0.38 * Math.min(1, Math.max(0, (z - cb) / Math.max(0.1, ch)));
  const tr = trunkRadius(f);
  const at = (dx, dy, z) => [p[0] + dx, p[1] + dy, z];
  const jit = (a) => (rnd() - 0.5) * 2 * a;
  if (kind === "cherry") {
    // サクラ（ソメイヨシノ）：太く短い幹が低いところで 3〜4 本の太い枝に分かれ、横へ低く長く伸びる。葉は横に広い平たい傘（下が平ら）
    const fork = g + (f.forkHeight ?? Math.min(2.2, h * 0.22));
    addLimb(m, at(0, 0, g - 0.3), at(jit(0.25), jit(0.25), fork), tr, tr * 0.8, bark);
    const a0 = rnd() * Math.PI * 2;
    const nb = 3 + (rnd() < 0.5 ? 1 : 0);
    const tips = [];
    for (let k = 0; k < nb; k++) {
      const t = a0 + (k / nb) * Math.PI * 2 + jit(0.45);
      const r = w * (0.3 + jit(0.06));
      const tip = at(Math.cos(t) * r, Math.sin(t) * r, cb + ch * (0.3 + rnd() * 0.15));
      const mid = at(Math.cos(t) * r * 0.45, Math.sin(t) * r * 0.45, fork + (tip[2] - fork) * 0.65);
      addLimb(m, at(0, 0, fork - 0.2), mid, tr * 0.62, tr * 0.42, bark, 6);
      addLimb(m, mid, tip, tr * 0.42, tr * 0.18, bark, 5);
      tips.push(t);
    }
    // 葉：まん中の大きな平たい塊と、枝の先ごとの塊・そのあいだの塊（外へ垂れ下がる）
    addBlob(m, at(jit(w * 0.04), jit(w * 0.04), cb + ch * 0.62), [w * 0.3, w * 0.3, ch * 0.32], leaf, rnd, { shade });
    for (const t of tips) {
      for (const [dt, rk, zk] of [[0, 0.33, 0.48], [0.5, 0.24, 0.4]]) {
        const tt = t + dt + jit(0.15);
        const sz = 0.8 + rnd() * 0.35;
        addBlob(m, at(Math.cos(tt) * w * rk, Math.sin(tt) * w * rk, cb + ch * (zk + rnd() * 0.12)), [w * 0.2 * sz, w * 0.2 * sz, ch * 0.24 * sz], leaf, rnd, { shade });
      }
    }
    return;
  }
  // 幹（葉の中まで）
  addLimb(m, at(0, 0, g - 0.3), at(jit(0.2), jit(0.2), cb + ch * (kind === "conifer" ? 0.8 : 0.45)), tr, tr * 0.55, bark);
  if (kind === "broad") {
    // ケヤキ：幹から何本かの太い枝が斜め上へ広がり（下から見える）、その先に葉の塊が傘のように
    const a0 = rnd() * Math.PI * 2;
    for (let k = 0; k < 4; k++) {
      const t = a0 + (k / 4) * Math.PI * 2 + jit(0.4);
      addLimb(m, at(0, 0, cb - ch * 0.05), at(Math.cos(t) * w * 0.27, Math.sin(t) * w * 0.27, cb + ch * 0.42), tr * 0.6, tr * 0.25, bark, 5);
    }
    addBlob(m, at(jit(w * 0.04), jit(w * 0.04), cb + ch * 0.6), [w * 0.36, w * 0.36, ch * 0.36], leaf, rnd, { shade });
    const n = 6;
    for (let k = 0; k < n; k++) {
      const t = a0 + (k / n) * Math.PI * 2 + jit(0.3);
      const r = w * (0.26 + jit(0.03));
      const s = 0.85 + rnd() * 0.3;
      addBlob(m, at(Math.cos(t) * r, Math.sin(t) * r, cb + ch * (0.4 + rnd() * 0.15)), [w * 0.24 * s, w * 0.24 * s, ch * 0.26 * s], leaf, rnd, { shade });
    }
    addBlob(m, at(jit(w * 0.08), jit(w * 0.08), top - ch * 0.24), [w * 0.25, w * 0.25, ch * 0.22], leaf, rnd, { shade });
  } else if (kind === "round") {
    // 丸い木（クスノキ・サクラなど）：大きな塊に、まわりの小さな塊
    addBlob(m, at(0, 0, cb + ch * 0.5), [w * 0.42, w * 0.42, ch * 0.5], leaf, rnd, { shade });
    const a0 = rnd() * Math.PI * 2;
    for (let k = 0; k < 5; k++) {
      const t = a0 + (k / 5) * Math.PI * 2 + jit(0.35);
      const r = w * (0.25 + jit(0.04));
      addBlob(m, at(Math.cos(t) * r, Math.sin(t) * r, cb + ch * (0.38 + rnd() * 0.2)), [w * 0.24, w * 0.24, ch * 0.3], leaf, rnd, { shade });
    }
  } else if (kind === "ginkgo") {
    // イチョウ：縦長の卵形（下が太く、上へ細く）
    for (const [zk, rk, hk] of [[0.24, 0.48, 0.28], [0.54, 0.42, 0.28], [0.8, 0.29, 0.21]]) {
      addBlob(m, at(jit(w * 0.05), jit(w * 0.05), cb + ch * zk), [w * rk, w * rk, ch * hk], leaf, rnd, { shade, lump: 0.12 });
    }
  } else if (kind === "cedar") {
    // ヒマラヤスギ（大きく育ったもの）：高い幹から、横に長く張り出す枝の層（平たい塊）が上へ小さく重なる。層ごとにまわりへ枝先の塊
    addLimb(m, at(0, 0, cb), at(jit(0.15), jit(0.15), top - ch * 0.12), tr * 0.55, tr * 0.3, bark);
    for (let k = 0; k < 4; k++) {
      const z = cb + ch * (0.1 + 0.25 * k);
      const r = (w / 2) * (1 - 0.21 * k);
      addBlob(m, at(jit(0.3), jit(0.3), z), [r * 0.62, r * 0.62, ch * 0.11], leaf, rnd, { shade, lump: 0.18 });
      const a0 = rnd() * Math.PI * 2;
      const nb = 5 - Math.min(2, k);
      for (let j = 0; j < nb; j++) {
        const t = a0 + (j / nb) * Math.PI * 2 + jit(0.35);
        const rr = r * (0.58 + jit(0.08));
        addBlob(m, at(Math.cos(t) * rr, Math.sin(t) * rr, z - ch * (0.02 + rnd() * 0.04)), [r * 0.42, r * 0.42, ch * 0.08], leaf, rnd, { shade, lump: 0.2 });
      }
    }
  } else if (kind === "palm") {
    // シュロ：幹（上の共通の幹が葉の中まで）の先の付け根から、柄の長い扇の葉が四方へ。外ほど垂れ、いくつかは上を向く。
    // 扇の葉は柄の先の平たい塊、付け根には枯れ葉の茶色い塊
    const z0 = cb + ch * 0.45;
    const hub = at(0, 0, z0);
    addBlob(m, at(0, 0, z0 - ch * 0.12), [tr * 1.6, tr * 1.6, ch * 0.18], bark, rnd, { shade, lump: 0.2 });
    const a0 = rnd() * Math.PI * 2;
    const nf = 12;
    for (let k = 0; k < nf; k++) {
      const t = a0 + (k / nf) * Math.PI * 2 + jit(0.22);
      const up = k % 3 === 0;
      const r = (w / 2) * (0.78 + rnd() * 0.22);
      const [ce, se] = [Math.cos(t), Math.sin(t)];
      const mid = at(ce * r * 0.42, se * r * 0.42, z0 + ch * (up ? 0.42 : 0.2));
      const tip = at(ce * r * 0.85, se * r * 0.85, z0 + ch * (up ? 0.38 : -0.12 - rnd() * 0.12));
      addLimb(m, hub, mid, 0.04, 0.03, leaf, 4);
      addBlob(m, [(mid[0] + tip[0]) / 2, (mid[1] + tip[1]) / 2, (mid[2] + tip[2]) / 2], [r * 0.3, r * 0.3, ch * 0.1], leaf, rnd, { shade, lump: 0.28 });
    }
  } else {
    // 針葉樹：重ねた円すい
    for (let k = 0; k < 3; k++) addCone(m, at(jit(0.1), jit(0.1), cb + ch * k * 0.27), (w / 2) * (1 - 0.27 * k), ch * (k === 2 ? 0.46 : 0.42), leaf, shade, rnd);
  }
}

// 植え込みの低木（路面の shrubs）：囲んだ範囲に、こんもりした低木の塊をすきまなく並べる（SHRUB_PITCH m の升目を位置で決まる量だけ
// ずらす）。大きさ・高さ・緑の色合い（黄緑・濃い緑・ところどころ赤み）も位置で決まる（同じ範囲なら毎回同じ形）
const SHRUB_PITCH = 1.6;
function addCobbleBed(m, f, groundAt, cols, tint) {
  const ring = f.coords.map(toXY), rnd = seeded(hashStr(f.id));
  const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pitch = Math.max(f.stoneSize, Math.sqrt((x1 - x0) * (y1 - y0) / 500));
  const chalk = rgba(cols.member), gray = rgba(cols.steelLine);
  for (let y = y0 + pitch / 2; y < y1; y += pitch) {
    for (let x = x0 + pitch / 2; x < x1; x += pitch) {
      const p = [x + (rnd() - 0.5) * pitch * 0.55, y + (rnd() - 0.5) * pitch * 0.55];
      if (!pointInRing(...p, ring)) continue;
      const g = groundAt(toLngLat(p));
      if (!Number.isFinite(g)) continue;
      const r = f.stoneSize * (0.41 + 0.26 * rnd());
      addBlob(m, [...p, g + r * 0.21], [r, r * (0.65 + rnd() * 0.35), r * 0.65],
        tint(mix(chalk, gray, 0.05 + 0.36 * rnd())), rnd, { sphere: ICO0, lump: 0.23 });
    }
  }
}

function addShrubs(m, f, groundAt, cols, tint) {
  const ring = f.coords.map(toXY);
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  const greens = [cols.shrub1, cols.shrub2, cols.shrub3, cols.shrub4].map((c) => tint(rgba(c)));
  const rnd = seeded(hashStr(f.id));
  for (let gx = Math.min(...xs) + SHRUB_PITCH / 2; gx < Math.max(...xs); gx += SHRUB_PITCH) {
    for (let gy = Math.min(...ys) + SHRUB_PITCH / 2; gy < Math.max(...ys); gy += SHRUB_PITCH) {
      const r1 = leafHash(gx * 1.31, gy * 0.71, 1.7);
      const r2 = leafHash(gx * 0.93, gy * 1.77, 2.9);
      const r3 = leafHash(gx * 2.11, gy * 0.37, 4.1);
      const p = [gx + (r1 - 0.5) * SHRUB_PITCH * 0.7, gy + (r2 - 0.5) * SHRUB_PITCH * 0.7];
      if (!pointInRing(p[0], p[1], ring)) continue;
      const g = groundAt(toLngLat(p));
      if (!Number.isFinite(g)) continue;
      const R = SHRUB_PITCH * (0.58 + 0.3 * r3);
      const H = 0.75 + 0.65 * r1;
      const col = greens[r2 > 0.93 ? 3 : Math.floor(r3 * 2.999)];
      const shade = (z) => 0.7 + 0.3 * Math.min(1, Math.max(0, (z - g) / H));
      addBlob(m, [p[0], p[1], g + H * 0.42], [R, R * (0.85 + 0.3 * r2), H * 0.62], col, rnd, { lump: 0.16, shade });
    }
  }
}

// 生け垣：緑の箱に、上と横のでこぼこ（小さな塊を並べる）。rim なら両わきの高いほうの地面から（掘り下げた平地のふちの植え込み）
function addHedge(m, f, groundAt, col) {
  const { pts } = densify(f.coords.map(toXY), 0.7);
  const rnd = seeded(hashStr(f.id));
  const hw = f.thickness / 2;
  const bot = [];
  const top = [];
  for (const [i, p] of pts.entries()) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const g = f.rim ? railGround(groundAt, p, [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]) : groundAt(toLngLat(p));
    if (!Number.isFinite(g)) return;
    bot.push(g - 0.3);
    top.push(g + f.height - Math.min(0.25, f.height * 0.3));
  }
  const side = [col[0] * 0.88, col[1] * 0.88, col[2] * 0.88, col[3]];
  m.prism(offsetLine(pts, hw), offsetLine(pts, -hw), bot, top, { top: col, side });
  // 上の丸み：刈りこんだ上のふくらみを、少しずつ重ねて
  const r = Math.max(0.25, hw);
  pts.forEach((p, i) => {
    const s = 0.95 + rnd() * 0.1;
    addBlob(m, [p[0], p[1], top[i]], [r * s, r * s, Math.min(0.3, f.height * 0.3)], col, rnd, { lump: 0.06, sphere: ICO0 });
  });
}

function addWall(m, f, groundAt, c) {
  const { pts } = densify(f.coords.map(toXY), 2);
  const hw = f.thickness / 2;
  const Lo = offsetLine(pts, hw + 0.4);
  const Ro = offsetLine(pts, -hw - 0.4);
  // 下は両側の低いほうの地面より下まで、上は高いほうの地面 + 高さ（擁壁でも、上の地面から高さが出る）
  const bot = [];
  const top = [];
  for (let i = 0; i < pts.length; i++) {
    const g = [pts[i], Lo[i], Ro[i]].map((p) => groundAt(toLngLat(p))).filter(Number.isFinite);
    if (!g.length) return;
    bot.push(Math.min(...g, Number.isFinite(f.crest) ? f.crest - f.height : Infinity) - 0.5);
    top.push(f.crest ?? Math.max(...g) + f.height);
  }
  m.prism(offsetLine(pts, hw), offsetLine(pts, -hw), bot, top, { top: c, side: c });
}

// 柵（wall の kind "fence"）：縦の格子（0.11m おき）と上下の横の棒、2m おきの柱。向こうが透ける。高さは地面から
function addFence(m, f, groundAt, c, elevations = null) {
  const xy = f.coords.map(toXY);
  const h = f.height;
  const half = Math.min(0.03, f.thickness / 2);
  for (let i = 0; i + 1 < xy.length; i++) {
    const p = xy[i];
    const q = xy[i + 1];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-3) continue;
    const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
    const nn = [-u[1], u[0]];
    const at = (s) => [p[0] + u[0] * s, p[1] + u[1] * s];
    const g0 = elevations?.[i] ?? (f.rim ? railGround(groundAt, p, nn) : groundAt(toLngLat(p)));
    const g1 = elevations?.[i + 1] ?? (f.rim ? railGround(groundAt, q, nn) : groundAt(toLngLat(q)));
    if (!Number.isFinite(g0) || !Number.isFinite(g1)) continue;
    const gz = (s) => g0 + ((g1 - g0) * s) / L;
    // 縦の格子：細い板（面の向きは柵の横向き）
    const k = Math.max(1, Math.round(L / 0.11));
    for (let j = 0; j <= k; j++) {
      const sv = (L * j) / k;
      const A = at(Math.max(0, sv - 0.012));
      const B = at(Math.min(L, sv + 0.012));
      const z = gz(sv);
      m.quad([[A, z - 0.05], [B, z - 0.05], [B, z + h], [A, z + h]], [nn[0], nn[1], 0], c);
    }
    // 上と下の横の棒・柱
    const line = [at(0), at(L)];
    const L1 = line.map((v) => [v[0] + nn[0] * half, v[1] + nn[1] * half]);
    const R1 = line.map((v) => [v[0] - nn[0] * half, v[1] - nn[1] * half]);
    m.prism(L1, R1, [g0 + h - 0.05, g1 + h - 0.05], [g0 + h, g1 + h], { top: c, side: c });
    m.prism(L1, R1, [g0 + 0.06, g1 + 0.06], [g0 + 0.1, g1 + 0.1], { top: c, side: c });
    const np = Math.max(1, Math.round(L / 2));
    for (let j = 0; j <= np; j++) {
      const sv = (L * j) / np;
      const post = [at(Math.max(0, sv - 0.03)), at(Math.min(L, sv + 0.03))];
      const z = gz(sv);
      m.prism(post.map((v) => [v[0] + nn[0] * 0.03, v[1] + nn[1] * 0.03]), post.map((v) => [v[0] - nn[0] * 0.03, v[1] - nn[1] * 0.03]), [z - 0.1, z - 0.1], [z + h, z + h], { top: c, side: c });
    }
  }
}

// 太陽光パネルの屋根：ふちの笠木の幅と、パネルの行の目地の間隔（m）
const SOLAR_EDGE = 0.6;
const SOLAR_ROW = 1.7;
// 直線 p0 + d·t と凸な多角形 poly の重なり：[t0, t1]（重ならなければ null）
function clipLineConvex(poly, p0, d) {
  const s = ringArea(poly) > 0 ? 1 : -1;
  let t0 = -Infinity;
  let t1 = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    const f0 = s * (ex * (p0[1] - a[1]) - ey * (p0[0] - a[0])); // 辺の内側で正
    const fd = s * (ex * d[1] - ey * d[0]);
    if (Math.abs(fd) < 1e-12) {
      if (f0 < 0) return null;
      continue;
    }
    if (fd > 0) t0 = Math.max(t0, -f0 / fd);
    else t1 = Math.min(t1, -f0 / fd);
  }
  return t1 > t0 ? [t0, t1] : null;
}

// 2 点 a・b（[xy, z]）のあいだの角材（size 角。横の面は鉛直＝斜めの柱も、横から見て幅が変わらない）。両端はふた
function addBeam(m, a, b, size, c) {
  const d = [b[0][0] - a[0][0], b[0][1] - a[0][1], b[1] - a[1]];
  const L = Math.hypot(...d);
  if (L < 1e-6) return;
  const w = d.map((v) => v / L);
  // 横（水平で、向きに直角）と縦（向きと横に直角）。真上を向く材は東西を横に
  let hz = [-w[1], w[0], 0];
  const hl = Math.hypot(hz[0], hz[1]);
  hz = hl < 1e-6 ? [1, 0, 0] : [hz[0] / hl, hz[1] / hl, 0];
  const vt = [w[1] * hz[2] - w[2] * hz[1], w[2] * hz[0] - w[0] * hz[2], w[0] * hz[1] - w[1] * hz[0]];
  const hs = size / 2;
  const corner = (p, sh, sv) => [[p[0][0] + hz[0] * sh * hs + vt[0] * sv * hs, p[0][1] + hz[1] * sh * hs + vt[1] * sv * hs], p[1] + vt[2] * sv * hs];
  const ks = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let k = 0; k < 4; k++) {
    const [s0, v0] = ks[k];
    const [s1, v1] = ks[(k + 1) % 4];
    const nn = [0, 1, 2].map((j) => (hz[j] * (s0 + s1) + vt[j] * (v0 + v1)) / 2);
    const nl = Math.hypot(...nn) || 1;
    m.quad([corner(a, s0, v0), corner(b, s0, v0), corner(b, s1, v1), corner(a, s1, v1)], nn.map((v) => v / nl), c);
  }
  for (const [p, sg] of [[a, -1], [b, 1]]) m.quad(ks.map(([sh, sv]) => corner(p, sh, sv)), w.map((v) => v * sg), c);
}

// 2 点 a・b（[xy, z]）のあいだの丸い管（半径 r、sides 角形）。両端はふた
function addTube(m, a, b, r, c, sides = 6) {
  const d = [b[0][0] - a[0][0], b[0][1] - a[0][1], b[1] - a[1]];
  const L = Math.hypot(...d);
  if (L < 1e-6) return;
  const w = d.map((v) => v / L);
  // w に直角な 2 本（e1・e2）
  const t = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  let e1 = [w[1] * t[2] - w[2] * t[1], w[2] * t[0] - w[0] * t[2], w[0] * t[1] - w[1] * t[0]];
  const l1 = Math.hypot(...e1);
  e1 = e1.map((v) => v / l1);
  const e2 = [w[1] * e1[2] - w[2] * e1[1], w[2] * e1[0] - w[0] * e1[2], w[0] * e1[1] - w[1] * e1[0]];
  const ring = (p, k) => {
    const an = (2 * Math.PI * k) / sides;
    const o = [0, 1, 2].map((j) => (e1[j] * Math.cos(an) + e2[j] * Math.sin(an)) * r);
    return [[p[0][0] + o[0], p[0][1] + o[1]], p[1] + o[2]];
  };
  for (let k = 0; k < sides; k++) {
    const am = (2 * Math.PI * (k + 0.5)) / sides;
    const n = [0, 1, 2].map((j) => e1[j] * Math.cos(am) + e2[j] * Math.sin(am));
    [ring(a, k), ring(b, k), ring(b, k + 1), ring(a, k), ring(b, k + 1), ring(a, k + 1)].forEach((p) => m.vert(p[0], p[1], n, c));
  }
  for (const [p, sg] of [[a, -1], [b, 1]]) {
    for (let k = 0; k < sides; k++) [p, ring(p, k), ring(p, k + 1)].forEach((q) => m.vert(q[0], q[1], w.map((v) => v * sg), c));
  }
}

// ガラスの手すり（wall の kind "glass"）：ガラスの板（地面から高さまで）と、上の細い手すり・下の細い枠。高さは両わきの高いほうの地面から（railGround）。
// curb があれば下は幅 curbWidth の石の縁石（折れ目は角まで延ばしてつなぐ）で、ガラスと下の枠はその上。
// ガラスの板は gm（あとで半透明で重ねる形。なければ m）
function addGlassRail(m, f, groundAt, glassCol, railCol, curbCol, gm = m) {
  const xy = f.coords.map(toXY);
  const h = f.height;
  const cb = f.curb || 0;
  // 点ごとの線に直角な向き（両はしはその区間、途中は前の区間）
  const nAt = (i) => {
    const [p, q] = i + 1 < xy.length ? [xy[i], xy[i + 1]] : [xy[i - 1], xy[i]];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
  };
  if (cb > 0) {
    const ln = offsetLine(xy, xy.map(() => curbWidth(f) / 2));
    const rn = offsetLine(xy, xy.map(() => -curbWidth(f) / 2));
    const gs = xy.map((p, i) => railGround(groundAt, p, nAt(i)));
    for (let i = 0; i + 1 < xy.length; i++) {
      if (!Number.isFinite(gs[i]) || !Number.isFinite(gs[i + 1])) continue;
      m.prism([ln[i], ln[i + 1]], [rn[i], rn[i + 1]], [gs[i] - 0.1, gs[i + 1] - 0.1], [gs[i] + cb, gs[i + 1] + cb], { top: curbCol, side: curbCol });
    }
  }
  for (let i = 0; i + 1 < xy.length; i++) {
    const p = xy[i];
    const q = xy[i + 1];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-3) continue;
    const nn = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
    const g0 = railGround(groundAt, p, nn);
    const g1 = railGround(groundAt, q, nn);
    if (!Number.isFinite(g0) || !Number.isFinite(g1)) continue;
    const side = (d) => [[p, q].map((v) => [v[0] + nn[0] * d, v[1] + nn[1] * d]), [p, q].map((v) => [v[0] - nn[0] * d, v[1] - nn[1] * d])];
    const [Lg, Rg] = side(0.012);
    gm.prism(Lg, Rg, [g0 + cb + 0.05, g1 + cb + 0.05], [g0 + h - 0.05, g1 + h - 0.05], { top: glassCol, side: glassCol });
    const [Lr, Rr] = side(0.03);
    m.prism(Lr, Rr, [g0 + h - 0.06, g1 + h - 0.06], [g0 + h, g1 + h], { top: railCol, side: railCol });
    m.prism(Lr, Rr, [g0 + cb - 0.05, g1 + cb - 0.05], [g0 + cb + 0.06, g1 + cb + 0.06], { top: railCol, side: railCol });
  }
}

// 斜めの格子（wall の kind "slant"）：ステンレスの丸棒の柵。断面は三角形：足もとの幅は thickness（両側の足の線は中心線から
// ±thickness/2）、上は 1 本の手すり（height。upright の側の足の真上＝直角三角形、なければまん中＝二等辺の A）。
// 左の面と右の面の棒を上の 1 点で合わせた「Λ」を SLANT_PITCH m おきに
// （左の面の棒の足は柵の向きに後ろへ、右の面の棒の足は前へ。傾きは点ごとの leans（度。点のあいだは距離で直線に））。
// 両側の足の線に太い丸棒、そのあいだに SLANT_TIE m おきの横の棒、両側の面の上から SLANT_MID m 下に細い手すり、
// 点ごとに A の形の枠（両側の足から上の手すりへ）。下は縁石（curb。幅は curbWidth）。高さは地面から
const SLANT_PITCH = 0.12;
const SLANT_TIE = 0.55;
const SLANT_MID = 0.25;
function addSlantFence(m, f, groundAt, c, curbCol) {
  const xy = f.coords.map(toXY);
  const cb = f.curb || 0;
  const gs = xy.map((p) => groundAt(toLngLat(p)));
  if (!gs.every(Number.isFinite)) return;
  if (cb > 0) {
    const ln = offsetLine(xy, xy.map(() => curbWidth(f) / 2));
    const rn = offsetLine(xy, xy.map(() => -curbWidth(f) / 2));
    for (let i = 0; i + 1 < xy.length; i++) m.prism([ln[i], ln[i + 1]], [rn[i], rn[i + 1]], [gs[i] - 0.1, gs[i + 1] - 0.1], [gs[i] + cb, gs[i + 1] + cb], { top: curbCol, side: curbCol });
  }
  const cum = cumulative(xy);
  const L = cum[cum.length - 1];
  const leans = f.leans || xy.map(() => 10);
  const RB = 0.04; // 足の線の丸棒の半径
  const half = Math.max(0, f.thickness / 2 - RB); // 中心線から足の線まで
  const ax = f.upright === "left" ? half : f.upright === "right" ? -half : 0; // 上の手すり（中心線から左へ）
  const zBot = (i) => gs[i] + cb + RB;
  const zTop = (i) => gs[i] + f.height;
  // 距離 s の中心線の点・向き u・左向き nl・棒の下と上の高さ・傾き
  const along = (s) => {
    let i = 1;
    while (i < cum.length - 1 && cum[i] < s) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    const t = (s - cum[i - 1]) / seg;
    const u = [(xy[i][0] - xy[i - 1][0]) / seg, (xy[i][1] - xy[i - 1][1]) / seg];
    const p = [xy[i - 1][0] + (xy[i][0] - xy[i - 1][0]) * t, xy[i - 1][1] + (xy[i][1] - xy[i - 1][1]) * t];
    const lerp = (a, b) => a + (b - a) * t;
    return { p, u, nl: [-u[1], u[0]], zb: lerp(zBot(i - 1), zBot(i)), zt: lerp(zTop(i - 1), zTop(i)), lean: lerp(leans[i - 1], leans[i]) };
  };
  const at = (p, u, nl, a, o) => [p[0] + u[0] * a + nl[0] * o, p[1] + u[1] * a + nl[1] * o];
  const n = Math.max(1, Math.floor(L / SLANT_PITCH));
  for (let k = 0; k < n; k++) {
    const s = ((k + 0.5) * L) / n;
    const { p, u, nl, zb, zt, lean } = along(s);
    const d = Math.min(0.6, (zt - zb) * Math.tan((lean * Math.PI) / 180));
    // 端の Λ は足を柵の端までに
    const da = Math.min(d, s), db = Math.min(d, L - s);
    const top = at(p, u, nl, 0, ax);
    addTube(m, [at(p, u, nl, -da, half), zb], [top, zt], 0.013, c, 5);
    addTube(m, [at(p, u, nl, db, -half), zb], [top, zt], 0.013, c, 5);
  }
  // 足の線の丸棒・上の手すり・両側の面の細い手すり（面の上の、上の手すりから SLANT_MID m 下）
  const feet = [half, -half].map((o) => offsetLine(xy, xy.map(() => o)));
  const topLine = offsetLine(xy, xy.map(() => ax));
  const mids = [half, -half].map((o) => offsetLine(xy, xy.map((_, i) => ax + ((o - ax) * SLANT_MID) / Math.max(0.3, zTop(i) - zBot(i)))));
  for (let i = 0; i + 1 < xy.length; i++) {
    for (const ft of feet) addTube(m, [ft[i], zBot(i)], [ft[i + 1], zBot(i + 1)], RB, c, 8);
    addTube(m, [topLine[i], zTop(i)], [topLine[i + 1], zTop(i + 1)], 0.025, c, 8);
    for (const md of mids) addTube(m, [md[i], zTop(i) - SLANT_MID], [md[i + 1], zTop(i + 1) - SLANT_MID], 0.015, c, 6);
  }
  // 足もとの横の棒（両側の足の線のあいだ）
  if (half > 0.05) {
    const nt = Math.max(1, Math.round(L / SLANT_TIE));
    for (let k = 0; k <= nt; k++) {
      const { p, u, nl, zb } = along((k * L) / nt);
      addTube(m, [at(p, u, nl, 0, half), zb], [at(p, u, nl, 0, -half), zb], 0.022, c, 6);
    }
  }
  // 点ごとの三角形の枠（区画の継ぎ目と両端）：両側の足から上の手すりへ
  xy.forEach((p, i) => {
    for (const ft of feet) addTube(m, [ft[i], gs[i] + cb], [topLine[i], zTop(i) + 0.02], 0.025, c, 6);
  });
}

// クロスの柵（wall の kind "xbrace"）：角の柱（bay m おき。なしは 1.8m）と、上と下の平たい横の棒、柱のあいだに X の筋交い
// （平たい鋼の棒）。折れ目と両端は柱 2 本。高さは地面から（rim なら両わきの高いほうの地面から）
function addCrossRail(m, f, groundAt, c) {
  const xy = f.coords.map(toXY);
  const h = f.height;
  const bay = f.bay || 1.8;
  const POST = 0.05;
  for (let i = 0; i + 1 < xy.length; i++) {
    const p = xy[i];
    const q = xy[i + 1];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 0.2) continue;
    const nn = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
    const g0 = f.rim ? railGround(groundAt, p, nn) : groundAt(toLngLat(p));
    const g1 = f.rim ? railGround(groundAt, q, nn) : groundAt(toLngLat(q));
    if (!Number.isFinite(g0) || !Number.isFinite(g1)) continue;
    // 両端の柱は辺の内側へ POST、柱どうしのあいだを bay に近い等分
    const at = (s) => [p[0] + ((q[0] - p[0]) * s) / L, p[1] + ((q[1] - p[1]) * s) / L];
    const gz = (s) => g0 + ((g1 - g0) * s) / L;
    const s0 = POST, s1 = L - POST;
    const n = f.crosses || Math.max(1, Math.round((s1 - s0) / bay));
    const posts = Array.from({ length: n + 1 }, (_, k) => s0 + ((s1 - s0) * k) / n);
    // North-east corner in IMG_0492: three frames, one light divider per
    // frame, two separate steel uprights at the joins between frames.
    if (f.paired && n%2===0) {
      for (let k=0;k<=n;k++) {
        const sv=posts[k], divider=k%2===1;
        const offsets=divider || !k || k===n ? [0] : [-.038,.038];
        for(const d of offsets) addBeam(m,[at(sv+d),gz(sv)+(divider?.139:-.01)],
          [at(sv+d),gz(sv)+h],divider?.018:.031,c);
      }
      for(let k=0;k<n;k+=2) {
        const a=posts[k]+(k?.038:0), b=posts[k+2]-(k+2<n?.038:0);
        for(const z of [.14,h-.012]) addBeam(m,[at(a),gz(a)+z],[at(b),gz(b)+z],.019,c);
        for(const u of [a,b]) for(const z of [.15,h-.02])
          addBeam(m,[at(u),gz(u)+z],[at(posts[k+1]),gz(posts[k+1])+h+.13-z],.016,c);
      }
      continue;
    }
    for (const sv of posts) addBeam(m, [at(sv), gz(sv) - 0.05], [at(sv), gz(sv) + h], POST, c);
    // 上と下の横の棒（平たい棒：太さ 0.03 の角材で）
    for (const z of [h - 0.02, 0.1]) addBeam(m, [at(s0), gz(s0) + z], [at(s1), gz(s1) + z], 0.03, c);
    // 筋交い：柱のあいだに X（下の棒から上の棒へ）
    for (let k = 0; k < n; k++) {
      const a = posts[k] + POST / 2, b = posts[k + 1] - POST / 2;
      addBeam(m, [at(a), gz(a) + 0.12], [at(b), gz(b) + h - 0.04], 0.025, c);
      addBeam(m, [at(a), gz(a) + h - 0.04], [at(b), gz(b) + 0.12], 0.025, c);
    }
  }
}

// 金網の柵（wall の kind "chain"＝菱形金網、"mesh"＝溶接の格子の網）：角の柱（bay m おき。なしは 2m。折れ目と両端にも）と上の平たい
// 手すり、柱のあいだに細い針金の網（chain は斜めに交わるひし形 CHAIN_W × CHAIN_H、mesh は縦 MESH_V・横 MESH_H おきの格子で下にも横の枠）。
// 網の面には薄い半透明の面（hz）も重ねる：針金は遠くでは細すぎて途切れるので、網があることを面の濃さで見せる。
// 高さは地面から（rim なら両わきの高いほうの地面から。base があればその高さの段の上から）。菱形金網は足もとの 0.05m 下まで垂らす
// （掘ったふちのきわに立つ）
const WIRE = 0.008;
const CHAIN_W = 0.1;
const CHAIN_H = 0.13;
const MESH_V = 0.075;
const MESH_H = 0.15;
function addWireFence(m, f, groundAt, frame, wire, hz) {
  const xy = f.coords.map(toXY);
  const datum = f.groundRef ? groundAt(f.groundRef) : null;
  const h = f.height;
  const bay = f.bay || 2;
  const chain = f.kind === "chain";
  const cable = f.style === "cableNet";
    const wireWidth = f.avenueRail ? .0019 : cable ? .0045 : WIRE;
  const diamondWidth = f.avenueRail ? .077 : cable ? .083 : CHAIN_W;
    if (f.avenueRail) wire = [.495,.489,.446,.032];
  const POST = f.wellMesh ? .036 : 0.05;
  const RAIL = chain ? 0.035 : 0.03; // 上の手すりの厚さと幅（chain は幅 0.065 の平たい材）
  const RAIL_W = chain ? 0.065 : 0.04;
  for (let i = 0; i + 1 < xy.length; i++) {
    const p = xy[i];
    const q = xy[i + 1];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 0.1) continue;
    const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
    const nn = [-u[1], u[0]];
    const foot = (v) => (datum ?? (f.rim ? railGround(groundAt, v, nn) : groundAt(toLngLat(v)))) + (f.base || 0);
    const g0 = f.avenueRail ? upperWalkHeight(p) : foot(p);
    const g1 = f.avenueRail ? upperWalkHeight(q) : foot(q);
    if (!Number.isFinite(g0) || !Number.isFinite(g1)) continue;
    if(i===0 && chain && f.id==="lw-fence-taki-keepout")endNotice(m,p,q,g0+h,g1+h,frame);
    const at = (s) => [p[0] + u[0] * s, p[1] + u[1] * s];
    const gz = (s) => g0 + ((g1 - g0) * s) / L;
    const P = (s, t) => [at(s), gz(s) + t]; // 柵の面の点（s は区間に沿う距離、t は足もとからの高さ）
    const n = Math.max(1, Math.round(L / bay));
    for (let k = 0; k <= n; k++) {
      if (k === 0 && i > 0) continue; // 折れ目の柱は前の区間で
      const sv = (L * k) / n;
      if (cable) {
        const feet=[at(sv-.05), at(sv+.05)];
        m.prism(...band(feet,.044,-.044),[gz(sv),gz(sv)],[gz(sv)+.015,gz(sv)+.015],{top:frame, side:frame});
      }
      if (f.avenueRail) railPost(m,addTube,P,sv,h,i===0 && k===n);
      else if (f.style === "tubular") addTube(m, P(sv, -0.05), P(sv, h + 0.025), 0.04, frame, 12);
      else addBeam(m, [at(sv), gz(sv) - 0.05], [at(sv), gz(sv) + h], POST, frame);
    }
    const side = (d) => [[at(0), at(L)].map((v) => [v[0] + nn[0] * d, v[1] + nn[1] * d]), [at(0), at(L)].map((v) => [v[0] - nn[0] * d, v[1] - nn[1] * d])];
    const [Lr, Rr] = side(RAIL_W / 2);
    if (f.avenueRail) {
      railShoe(m,p,q,g0,g1);
      for (const t of [h-.066,.128]) addTube(m,P(0,t),P(L,t),.019,brightRail,12);
    } else if (f.style === "tubular") {
      addTube(m, P(0, h - 0.025), P(L, h - 0.025), 0.026, frame, 12);
      addTube(m, P(0, 0.04), P(L, 0.04), 0.019, frame, 8);
    } else m.prism(Lr, Rr, [g0 + h - RAIL, g1 + h - RAIL], [g0 + h, g1 + h], { top: frame, side: frame });
    if (!chain) {
      const [Lb, Rb] = side(0.02);
      m.prism(Lb, Rb, [g0 + 0.05, g1 + 0.05], [g0 + 0.09, g1 + 0.09], { top: frame, side: frame });
    }
    const tb = f.avenueRail ? .128 : cable ? .045 : chain ? -0.05 : 0.09;
    const tt = h - (f.avenueRail ? .066 : RAIL);
    const nrm = [nn[0], nn[1], 0];
    // 針金：柵の面の (s, t) の線分を、太さ WIRE の細い四角に
    const seg = (s0, t0, s1, t1) => {
      const dl = Math.hypot(s1 - s0, t1 - t0) || 1;
      const ps = (-(t1 - t0) / dl) * (wireWidth / 2);
      const pt = ((s1 - s0) / dl) * (wireWidth / 2);
      m.quad([P(s0 - ps, t0 - pt), P(s1 - ps, t1 - pt), P(s1 + ps, t1 + pt), P(s0 + ps, t0 + pt)], nrm, wire);
    };
    if(f.wellMesh){
      // Integrate the small diamonds just as for the indoor balustrade.
      hz.quad([P(0,tb),P(L,tb),P(L,tt),P(0,tt)],nrm,[...wire.slice(0,3),58/255]);
      continue;
    }
    if (chain) {
      // ひし形：傾き ±k の 2 組の線 s = a ± (t − tb)/k（a は CHAIN_W おき）を、網の四角（0〜L × tb〜tt）で切る
      const k = (f.avenueRail ? .158 : cable ? .17 : CHAIN_H) / diamondWidth;
      const span = (tt - tb) / k;
      for (const sg of [1, -1]) {
        const j0 = sg > 0 ? Math.ceil(-span / diamondWidth) : 0;
        const j1 = sg > 0 ? Math.floor(L / diamondWidth) : Math.floor((L + span) / diamondWidth);
        for (let j = j0; j <= j1; j++) {
          const a = j * diamondWidth;
          const lo = Math.max(tb, sg > 0 ? tb - k * a : tb + k * (a - L));
          const hi = Math.min(tt, sg > 0 ? tb + k * (L - a) : tb + k * a);
          if (hi - lo < 1e-3) continue;
          const sAt = (t) => a + (sg * (t - tb)) / k;
          seg(sAt(lo), lo, sAt(hi), hi);
        }
      }
    } else {
      for (let j = 1; j * MESH_V < L - 0.03; j++) seg(j * MESH_V, tb, j * MESH_V, tt);
      for (let j = 1; tb + j * MESH_H < tt - 0.03; j++) seg(0, tb + j * MESH_H, L, tb + j * MESH_H);
    }
    hz.quad([P(0, tb), P(L, tb), P(L, tt), P(0, tt)], nrm, wire);
  }
}

// ベンチ（wall の kind "bench"）：木の座面（上の面が高さ height、奥行き thickness、厚さ 0.07）と、BENCH_LEG m おきの木の脚。
// 点の並びに沿って（閉じた並び＝最初と同じ点で終われば、木のまわりを囲むベンチ。角は留め継ぎ）
const BENCH_LEG = 1.4;
// 本館前の芝生のベンチ。木の角材が長手に通り、芝生側の側面まで回り込む。
function addCantileverBench(m, f, xy, gs, c) {
  const [[x, y], end] = xy;
  const len = Math.hypot(end[0] - x, end[1] - y);
  if (len < 0.3) return;
  const ux = (end[0] - x) / len, uy = (end[1] - y) / len;
  const at = (s, v, z) => [[x + ux * s - uy * v, y + uy * s + ux * v], gs[0] + (gs[1] - gs[0]) * s / len + z];
  const half = f.thickness / 2, h = f.height - 0.03, radius = Math.min(0.20, half, h * 0.6);
  const flat = f.thickness - radius, arc = radius * Math.PI / 2;
  const profile = t => {
    if (t <= flat) return [t - half, h];
    if (t < flat + arc) {
      const a = (t - flat) / radius;
      return [half - radius + radius * Math.sin(a), h - radius + radius * Math.cos(a)];
    }
    return [half, h - radius - (t - flat - arc)];
  };
  const total = flat + arc + Math.max(0, h - radius - 0.075);
  const count = Math.max(3, Math.round(total / 0.061)), pitch = total / count;
  for (let i = 0; i < count; i++) {
    const [v, z] = profile((i + 0.5) * pitch);
    const k = 0.72 + 0.08 * ((i * 3) % 5) / 4;
    addBeam(m, at(0, v, z), at(len, v, z), pitch * 0.88, [c[0] * k, c[1] * k, c[2] * k, c[3]]);
  }
  const frame = [c[0] * 0.34, c[1] * 0.36, c[2] * 0.40, c[3]];
  for (const s of [0.16, len - 0.16]) {
    const rail = [[-half + .04, h - .05], [half - radius, h - .05], [half - .06, h - radius], [half - .06, .045], [-half + .06, .045]];
    for (let j = 1; j < rail.length; j++) addBeam(m, at(s, ...rail[j - 1]), at(s, ...rail[j]), .055, frame);
  }
}
function addTreeSeat(m, f, ring, gs, c, finishes) {
  const promenade=/^deck-bench-[we][1-8]$/.test(f.id);
  const hw = f.thickness / 2, sg = ringArea(ring) < 0 ? 1 : -1;
  const closed = r => [...r, r[0]];
  const loop = (r, d) => closed(offsetRingBy(r, r.map(() => sg * d)));
  const stain = k => [c[0] * k, c[1] * k, c[2] * k, c[3]];
  const thickness=promenade?.029:.045;
  const top = gs.map(z => z + f.height), bottom = top.map(z => z - thickness);
  const side = stain(promenade?.49:.60);
  for (const [left, right, color] of [[hw, .006, stain(0.81)], [-.006, -hw, stain(0.75)]]) {
    const L=loop(ring,left),R=loop(ring,right);
    m.prism(L, R, bottom, top, { top: color, side }, { caps: false, bottom: true });
    if(promenade && finishes) {
      // Only the two top planks collect rain or snow. Side faces, the slot,
      // the ground under the seat and its collision volume are unchanged.
      const seats=(finishes.seatTops ||= []);
      for(let i=0;i<ring.length;i++){
        const j=(i+1)%ring.length;
        const u=Math.hypot(ring[j][0]-ring[i][0],ring[j][1]-ring[i][1])/3.12;
        const a=[...L[i],top[i],0,0,hw,2], b=[...R[i],top[i],0,1/12,hw,2];
        const d=[...L[i+1],top[j],u,0,hw,2], e=[...R[i+1],top[j],u,1/12,hw,2];
        seats.push(...a,...b,...e,...a,...e,...d);
      }
    }
  }
  // A timber lining separates the root bed from the ends of the deck boards.
  const bed = treeBedRing(ring, f.thickness);
  m.prism(loop(bed, .024), loop(bed, -.024), gs.map(z => z - .04), gs.map(z => z + .026),
    { top: stain(.52), side }, { caps: false });
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
    if (len < 0.3) continue;
    const at = (t, offset = 0) => [p[0] + dx * t - dy * offset / len, p[1] + dy * t + dx * offset / len];
    if(promenade) {
      // S__47104047 and 49: a thin overhanging seat, a recessed
      // stretcher and a groove between the two cheeks of each foot.
      const pair=(start,end,d)=>[at(start,d),at(end,d)];
      const tint=stain(.38);
      m.prism(pair(0,1,hw-.034),pair(0,1,.034-hw),
        [bottom[i]-.039,bottom[i+1]-.039],[bottom[i],bottom[i+1]],
        {top:side,side:tint},{bottom:true});
      const inset=Math.min(.27,.54/len);
      for(const t of [inset,1-inset]){
        const foot=gs[i]*(1-t)+gs[i+1]*t,cap=foot+f.height-thickness-.039;
        const block=(a,b,d,col)=>m.prism(pair(t+a/len,t+b/len,d),pair(t+a/len,t+b/len,-d),
          [foot-.02,foot-.02],[cap,cap],{top:side,side:col});
        block(-.047,.047,hw*.48,tint);
        for(const k of [-1,1]) block(k*.047-.013,k*.047+.013,hw*.72,side);
      }
      continue;
    }
    addBeam(m, [p, bottom[i] - .045], [q, bottom[i + 1] - .045], .09, side);
    const inset = Math.min(.28, .48 / len);
    for (const t of [inset, 1 - inset]) {
      const g = gs[i] + (gs[i + 1] - gs[i]) * t;
      const cap = g + f.height - .045;
      const front = [at(t - .065 / len, hw * .70), at(t + .065 / len, hw * .70)];
      const back = [at(t - .065 / len, -hw * .70), at(t + .065 / len, -hw * .70)];
      m.prism(front, back, [g - .04, g - .04], [cap, cap], { top: side, side });
    }
  }
}

function addBench(m, f, groundAt, c, finishes) {
  const xy = f.coords.map(toXY);
  if (xy.length < 2) return;
  const gs = xy.map((p) => groundAt(toLngLat(p)));
  if (!gs.every(Number.isFinite)) return;
  if (f.stationSeat) return treeBench(m,xy,gs,c,offsetRingBy,addBeam,f.id==="stn-bench-1");
  if (f.lawnSeat) return lawnBench(m,xy,groundAt(f.groundRef),f.height,c,finishes);
  if (f.style === "treeSeat") return addTreeSeat(m, f, xy.slice(0, -1), gs, c, finishes);
  if (f.style === "cantilever" && xy.length === 2) return addCantileverBench(m, f, xy, gs, c);
  const hw = f.thickness / 2;
  const L = offsetLine(xy, hw), R = offsetLine(xy, -hw);
  const top = gs.map((g) => g + f.height);
  const side = [c[0] * 0.82, c[1] * 0.82, c[2] * 0.82, c[3]];
  m.prism(L, R, top.map((z) => z - 0.07), top, { top: c, side, bottom: side }, { bottom: true });
  // 脚：区間ごとに両端（角から 0.25m）と、そのあいだ BENCH_LEG m おき。座面の奥行きいっぱいの板の脚
  for (let i = 0; i + 1 < xy.length; i++) {
    const p = xy[i], q = xy[i + 1];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (len < 0.3) continue;
    const u = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
    const nl = [-u[1], u[0]];
    const n = Math.max(1, Math.round((len - 0.5) / BENCH_LEG));
    for (let k = 0; k <= n; k++) {
      const sv = 0.25 + ((len - 0.5) * k) / n;
      const c0 = [p[0] + u[0] * sv, p[1] + u[1] * sv];
      const g = gs[i] + ((gs[i + 1] - gs[i]) * sv) / len;
      const z1 = g + f.height - 0.07;
      const leg = [-1, 1].map((sg) => [c0[0] + nl[0] * sg * (hw - 0.04), c0[1] + nl[1] * sg * (hw - 0.04)]);
      const lf = leg.map((v) => [v[0] - u[0] * 0.05, v[1] - u[1] * 0.05]);
      const lb = leg.map((v) => [v[0] + u[0] * 0.05, v[1] + u[1] * 0.05]);
      m.prism([lf[0], lf[1]], [lb[0], lb[1]], [g - 0.05, g - 0.05], [z1, z1], { top: side, side });
    }
  }
}

// 石川台通路の引き抜き式車止め。coords は線の頂点ではなく、個々の支柱の中心。
function addBollards(m, f, groundAt, steel, collar) {
  const r = f.thickness / 2;
  for (const ll of f.coords) {
    const z = groundAt(ll);
    if (!Number.isFinite(z)) continue;
    const p = toXY(ll), h = f.height;
    addTube(m, [p, z - 0.035], [p, z + 0.02], r + 0.035, collar, 16);
    if(f.gardenLight) {
      addTube(m,[p,z+.019],[p,z+.61*h],r,collar,16);
      addTube(m,[p,z+.61*h],[p,z+.986*h],r,[.93,.907,.811,.5],16);
      addTube(m,[p,z+.986*h],[p,z+h],r+.001,steel,16);
      continue;
    }
    addTube(m, [p, z + 0.018], [p, z + h - 0.025], r, steel, 16);
    addTube(m, [p, z + h - 0.025], [p, z + h], r + 0.003, steel, 16);
    addTube(m, [p, z + h], [p, z + h + 0.003], r * 0.38, collar, 12);
  }
}

// ガードパイプ。通常の手すりは約2mおきに支柱を立てる。
function addRail(m, f, groundAt, c) {
  const xy = f.coords.map(toXY);
  const datum = f.groundRef ? groundAt(f.groundRef) : null;
  const h = f.height;
  const r = Math.min(0.035, Math.max(0.02, f.thickness / 2));
  for (let i = 0; i + 1 < xy.length; i++) {
    const p = xy[i];
    const q = xy[i + 1];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-3) continue;
    const nn = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L];
    const foot = v => (datum ?? (f.rim ? railGround(groundAt, v, nn) : groundAt(toLngLat(v)))) + (f.base || 0);
    const g0 = foot(p), g1 = foot(q);
    if (!Number.isFinite(g0) || !Number.isFinite(g1)) continue;
    const at = (s) => [p[0] + ((q[0] - p[0]) * s) / L, p[1] + ((q[1] - p[1]) * s) / L];
    const gz = (s) => g0 + ((g1 - g0) * s) / L;
    // 高さ 0.6m 未満（足もとの低い手すり）は上の 1 本だけ
    const bars = f.bars === 3 ? [h - r, h * 0.62, h * 0.29] : h < 0.6 ? [h - r] : [h - r, h * 0.55];
    for (const z of bars) addTube(m, [at(0), g0 + z], [at(L), g1 + z], r, c);
    // 折り返す誘導柵は、曲管を床の両端だけで支持する。
    if (f.style === "return") {
      for (const [end, g] of [[i === 0 ? p : null, g0], [i === xy.length - 2 ? q : null, g1]]) {
        if (!end) continue;
        addTube(m, [end, g - 0.025], [end, g + 0.02], r * 2.7, c, 12);
        addTube(m, [end, g], [end, g + h], r, c, 10);
      }
      continue;
    }
    const np = Math.max(1, Math.round(L / 2));
    for (let j = 0; j <= np; j++) {
      if (j === 0 && i > 0) continue; // 折れ目の柱は前の区間で
      const sv = (L * j) / np;
      addTube(m, [at(sv), gz(sv) - 0.1], [at(sv), gz(sv) + h], r * 1.15, c);
    }
  }
}

// 信号機（signal）：柱・腕・車の信号（腕の先。横に 3 灯：見る人から左が青、まん中が黄、右が赤）・歩行者の信号（柱に。上が赤、下が青）。
// 編集用の汎用形。大岡山駅前の測量済みの支柱・灯器には junctionSignal を使う。
function addSignal(m, f, groundAt, cols, tint) {
  const p = toXY(f.coords[0]);
  const g = groundAt(f.coords[0]);
  if (!Number.isFinite(g)) return;
  const col = (k) => tint(rgba(cols[k]));
  const pole = col("signalPole");
  const box = col("signalBox");
  const off = col("signalOff");
  const dir = (b) => [Math.sin((b * Math.PI) / 180), Math.cos((b * Math.PI) / 180)]; // 方位 → 平面の向き（東・北）
  const zt = g + f.height;
  addTube(m, [p, g - 0.2], [p, zt + 0.35], 0.11, pole, 8);
  // 腕：柱の上から bearing の向きへ（少し上がる）
  const ud = dir(f.bearing);
  const end = [p[0] + ud[0] * f.arm, p[1] + ud[1] * f.arm];
  if (f.arm > 0) addTube(m, [p, zt], [end, zt + f.arm * 0.04], 0.065, pole, 6);
  // 箱（中心 c・高さ z、面の向き b、横幅 w・高さ hh・奥行き d）と、面の上の丸い灯
  const head = (c, z, b, w, hh, d, lamps) => {
    const n = dir(b);
    const s = [-n[1], n[0]]; // 面を見る人は -n を向き、その人の右は (-n[1], n[0])
    const P = (x, dd) => [c[0] + s[0] * x + n[0] * dd, c[1] + s[1] * x + n[1] * dd];
    m.prism([P(-w / 2, d / 2), P(w / 2, d / 2)], [P(-w / 2, -d / 2), P(w / 2, -d / 2)], [z - hh / 2, z - hh / 2], [z + hh / 2, z + hh / 2], { top: box, side: box, bottom: box }, { bottom: true });
    for (const { x, y, r, on, sq } of lamps) {
      const N = [n[0], n[1], 0];
      const K = sq ? 4 : 12;
      for (let k = 0; k < K; k++) {
        const a0 = (2 * Math.PI * k) / K + (sq ? Math.PI / 4 : 0);
        const a1 = (2 * Math.PI * (k + 1)) / K + (sq ? Math.PI / 4 : 0);
        const rr = sq ? r * Math.SQRT2 : r;
        [[x, y], [x + rr * Math.cos(a0), y + rr * Math.sin(a0)], [x + rr * Math.cos(a1), y + rr * Math.sin(a1)]].forEach(([xx, yy]) => m.vert(P(xx, d / 2 + 0.01), z + yy, N, on || off));
      }
      // ひさし（灯の上に、面から前へ）
      if (!sq) m.quad([[P(x - r, d / 2), z + y + r + 0.02], [P(x + r, d / 2), z + y + r + 0.02], [P(x + r, d / 2 + 0.2), z + y + r + 0.02], [P(x - r, d / 2 + 0.2), z + y + r + 0.02]], [0, 0, 1], box);
    }
  };
  if (f.face != null) {
    head(end, zt - 0.05, f.face, 1.25, 0.45, 0.28, [
      { x: -0.4, y: 0, r: 0.14, on: null },
      { x: 0, y: 0, r: 0.14, on: null },
      { x: 0.4, y: 0, r: 0.14, on: col("lampRed") },
    ]);
  }
  for (const b of f.peds || []) {
    const n = dir(b);
    head([p[0] + n[0] * 0.3, p[1] + n[1] * 0.3], g + 2.9, b, 0.42, 0.86, 0.22, [
      { x: 0, y: 0.2, r: 0.14, on: null, sq: true },
      { x: 0, y: -0.2, r: 0.14, on: col("lampGreen"), sq: true },
    ]);
  }
}

// 壁の文字（building の letters）の字形：大文字の高さ 1 の線の並び（[x, y] の折れ線）と幅。弧は円・楕円の点で
const arcPts = (cx, cy, rx, ry, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, k) => {
  const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180;
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
});
const GLYPHS = {
  ...ishikawadaiLetters,
  A: { w: 0.8, s: [[[0, 0], [0.4, 1], [0.8, 0]], [[0.14, 0.33], [0.66, 0.33]]] },
  B: { w: 0.6, s: [[[0.32, 0.52], [0, 0.52], [0, 1], [0.3, 1], ...arcPts(0.3, 0.76, 0.24, 0.24, 90, -90, 10)], [[0, 0.52], [0, 0], [0.33, 0], ...arcPts(0.33, 0.26, 0.26, 0.26, -90, 90, 10)]] },
  C: { w: 0.9, s: [arcPts(0.5, 0.5, 0.5, 0.5, 45, 315, 24)] },
  D: { w: 0.8, s: [[[0.3, 0], [0, 0], [0, 1], [0.3, 1], ...arcPts(0.3, 0.5, 0.5, 0.5, 90, -90, 16)]] },
  E: { w: 0.52, s: [[[0.52, 1], [0, 1], [0, 0], [0.52, 0]], [[0, 0.5], [0.45, 0.5]]] },
  F: { w: 0.52, s: [[[0.52, 1], [0, 1], [0, 0]], [[0, 0.5], [0.45, 0.5]]] },
  G: { w: 1, s: [[...arcPts(0.5, 0.5, 0.5, 0.5, 45, 360, 24), [0.55, 0.5]]] },
  H: { w: 0.7, s: [[[0, 0], [0, 1]], [[0.7, 0], [0.7, 1]], [[0, 0.5], [0.7, 0.5]]] },
  I: { w: 0, s: [[[0, 0], [0, 1]]] },
  J: { w: 0.42, s: [[[0.42, 1], ...arcPts(0.21, 0.24, 0.21, 0.24, 0, -180, 10)]] },
  K: { w: 0.62, s: [[[0, 0], [0, 1]], [[0.6, 1], [0, 0.38]], [[0.2, 0.58], [0.62, 0]]] },
  L: { w: 0.48, s: [[[0, 1], [0, 0], [0.48, 0]]] },
  M: { w: 0.9, s: [[[0, 0], [0.1, 1], [0.45, 0], [0.8, 1], [0.9, 0]]] },
  N: { w: 0.7, s: [[[0, 0], [0, 1], [0.7, 0], [0.7, 1]]] },
  O: { w: 1, s: [arcPts(0.5, 0.5, 0.5, 0.5, 0, 360, 28)] },
  P: { w: 0.56, s: [[[0, 0], [0, 1], [0.3, 1], ...arcPts(0.3, 0.74, 0.26, 0.26, 90, -90, 12), [0, 0.48]]] },
  Q: { w: 1, s: [arcPts(0.5, 0.5, 0.5, 0.5, 0, 360, 28), [[0.6, 0.28], [0.98, -0.06]]] },
  R: { w: 0.6, s: [[[0, 0], [0, 1], [0.3, 1], ...arcPts(0.3, 0.74, 0.26, 0.26, 90, -90, 12), [0, 0.48]], [[0.26, 0.48], [0.6, 0]]] },
  S: { w: 0.56, s: [[[0.52, 0.88], [0.42, 0.98], [0.27, 1], [0.11, 0.96], [0.03, 0.83], [0.06, 0.67], [0.2, 0.57], [0.38, 0.48], [0.52, 0.37], [0.56, 0.21], [0.49, 0.07], [0.31, 0], [0.13, 0.02], [0, 0.12]]] },
  T: { w: 0.7, s: [[[0, 1], [0.7, 1]], [[0.35, 1], [0.35, 0]]] },
  U: { w: 0.66, s: [[[0, 1], ...arcPts(0.33, 0.33, 0.33, 0.33, 180, 360, 14), [0.66, 1]]] },
  V: { w: 0.76, s: [[[0, 1], [0.38, 0], [0.76, 1]]] },
  W: { w: 1.02, s: [[[0, 1], [0.255, 0], [0.51, 1], [0.765, 0], [1.02, 1]]] },
  X: { w: 0.66, s: [[[0, 1], [0.66, 0]], [[0.66, 1], [0, 0]]] },
  Y: { w: 0.68, s: [[[0, 1], [0.34, 0.5], [0.68, 1]], [[0.34, 0.5], [0.34, 0]]] },
  Z: { w: 0.64, s: [[[0.04, 1], [0.64, 1], [0, 0], [0.64, 0]]] },
  "&": { w: 0.78, s: [[[0.78, 0], [0.2, 0.62], [0.13, 0.76], [0.16, 0.9], [0.28, 0.99], [0.41, 0.97], [0.48, 0.86], [0.44, 0.72], [0.3, 0.6], [0.1, 0.45], [0.02, 0.3], [0.05, 0.13], [0.18, 0.02], [0.36, 0], [0.55, 0.08], [0.72, 0.32]]] },
  0: { w: 0.6, s: [arcPts(0.3, 0.5, 0.3, 0.5, 0, 360, 24)] },
  1: { w: 0.32, s: [[[0, 0.82], [0.3, 1], [0.3, 0]]] },
  2: { w: 0.56, s: [[[0.02, 0.78], [0.08, 0.92], [0.24, 1], [0.42, 0.96], [0.52, 0.8], [0.46, 0.62], [0, 0], [0.56, 0]]] },
  3: { w: 0.55, s: [[[0.02, 0.9], [0.15, 1], [0.35, 1], [0.48, 0.88], [0.48, 0.68], [0.32, 0.55], [0.18, 0.55]], [[0.32, 0.55], [0.5, 0.42], [0.53, 0.2], [0.41, 0.04], [0.22, 0], [0.04, 0.08]]] },
  4: { w: 0.6, s: [[[0.45, 0], [0.45, 1], [0, 0.3], [0.6, 0.3]]] },
  5: { w: 0.55, s: [[[0.5, 1], [0.09, 1], [0.04, 0.56], [0.2, 0.62], [0.38, 0.6], [0.52, 0.45], [0.54, 0.25], [0.42, 0.06], [0.25, 0], [0.05, 0.08]]] },
  6: { w: 0.55, s: [[[0.45, 0.95], [0.3, 1], [0.12, 0.9], [0.02, 0.6], [0.02, 0.3], [0.12, 0.06], [0.28, 0], [0.45, 0.06], [0.54, 0.25], [0.48, 0.45], [0.3, 0.53], [0.12, 0.45], [0.03, 0.3]]] },
  7: { w: 0.55, s: [[[0, 1], [0.55, 1], [0.15, 0]]] },
  8: { w: 0.55, s: [arcPts(0.275, 0.76, 0.22, 0.24, 0, 360, 16), arcPts(0.275, 0.26, 0.275, 0.26, 0, 360, 18)] },
  9: { w: 0.54, s: [[[0.1, 0.05], [0.25, 0], [0.42, 0.1], [0.52, 0.4], [0.52, 0.7], [0.42, 0.94], [0.26, 1], [0.09, 0.94], [0, 0.75], [0.06, 0.55], [0.24, 0.47], [0.42, 0.55], [0.51, 0.7]]] },
  "-": { w: 0.4, s: [[[0, 0.45], [0.4, 0.45]]] },
  "'": { w: 0.06, s: [[[0.03, 0.72], [0.03, 1]]] },
  // 時刻の区切り（エレベーターの表示の時刻。2026-11-12）
  ":": { w: 0.08, s: [[[0.04, 0.2], [0.04, 0.3]], [[0.04, 0.62], [0.04, 0.72]]] },
  // 小文字（計算式の時計の「h」「min」、棚の貼り紙の「FREE to USE」。2026-11-13）：x の高さ 0.62
  h: { w: 0.48, s: [[[0, 0], [0, 1]], [[0, 0.42], [0.1, 0.56], [0.24, 0.62], [0.4, 0.58], [0.48, 0.44], [0.48, 0]]] },
  m: { w: 0.78, s: [[[0, 0], [0, 0.62]], [[0, 0.44], [0.1, 0.58], [0.22, 0.62], [0.33, 0.58], [0.39, 0.44], [0.39, 0]], [[0.39, 0.44], [0.49, 0.58], [0.61, 0.62], [0.72, 0.58], [0.78, 0.44], [0.78, 0]]] },
  n: { w: 0.48, s: [[[0, 0], [0, 0.62]], [[0, 0.42], [0.1, 0.56], [0.24, 0.62], [0.4, 0.58], [0.48, 0.44], [0.48, 0]]] },
  i: { w: 0, s: [[[0, 0], [0, 0.62]], [[0, 0.82], [0, 0.92]]] },
  t: { w: 0.34, s: [[[0.12, 0.92], [0.12, 0.12], [0.2, 0.02], [0.34, 0.02]], [[0, 0.62], [0.32, 0.62]]] },
  o: { w: 0.56, s: [arcPts(0.28, 0.31, 0.28, 0.31, 0, 360, 20)] },
  // 看板の漢字（東京科学大学）：1 の正方形の中の線
  東: { w: 1, s: [[[0.08, 0.86], [0.92, 0.86]], [[0.2, 0.72], [0.2, 0.34]], [[0.2, 0.72], [0.8, 0.72], [0.8, 0.34]], [[0.2, 0.53], [0.8, 0.53]], [[0.2, 0.34], [0.8, 0.34]], [[0.5, 1], [0.5, 0]], [[0.46, 0.34], [0.06, 0.04]], [[0.54, 0.34], [0.94, 0.04]]] },
  京: { w: 1, s: [[[0.5, 1], [0.5, 0.88]], [[0.06, 0.86], [0.94, 0.86]], [[0.24, 0.72], [0.24, 0.46]], [[0.24, 0.72], [0.76, 0.72], [0.76, 0.46]], [[0.24, 0.46], [0.76, 0.46]], [[0.5, 0.46], [0.5, 0.02], [0.4, 0.1]], [[0.3, 0.32], [0.12, 0.1]], [[0.7, 0.32], [0.88, 0.1]]] },
  科: { w: 1, s: [[[0.4, 0.98], [0.08, 0.88]], [[0.04, 0.68], [0.44, 0.68]], [[0.24, 0.9], [0.24, 0]], [[0.23, 0.62], [0.04, 0.24]], [[0.26, 0.56], [0.42, 0.42]], [[0.6, 0.9], [0.7, 0.82]], [[0.58, 0.7], [0.7, 0.6]], [[0.5, 0.4], [0.98, 0.48]], [[0.8, 1], [0.8, 0]]] },
  学: { w: 1, s: [[[0.26, 0.98], [0.33, 0.86]], [[0.5, 1], [0.52, 0.86]], [[0.76, 0.98], [0.66, 0.86]], [[0.08, 0.7], [0.08, 0.8], [0.92, 0.8], [0.9, 0.7]], [[0.28, 0.66], [0.7, 0.66], [0.5, 0.52]], [[0.5, 0.52], [0.5, 0.02], [0.4, 0.08]], [[0.06, 0.38], [0.94, 0.38]]] },
  大: { w: 1, s: [[[0.08, 0.66], [0.92, 0.66]], [[0.5, 1], [0.5, 0.6], [0.06, 0.02]], [[0.52, 0.56], [0.94, 0.02]]] },
  // 東工大時代の正門の銘板（東京工業大學。學は旧字）
  工: { w: 1, s: [[[0.14, 0.86], [0.86, 0.86]], [[0.5, 0.86], [0.5, 0.1]], [[0.04, 0.1], [0.96, 0.1]]] },
  業: { w: 1, s: [[[0.22, 0.98], [0.3, 0.89]], [[0.78, 0.98], [0.7, 0.89]], [[0.4, 1], [0.4, 0.75]], [[0.6, 1], [0.6, 0.75]], [[0.12, 0.87], [0.88, 0.87]], [[0.06, 0.75], [0.94, 0.75]], [[0.2, 0.63], [0.8, 0.63]], [[0.2, 0.52], [0.8, 0.52]], [[0.04, 0.39], [0.96, 0.39]], [[0.5, 0.75], [0.5, 0]], [[0.46, 0.35], [0.1, 0.05]], [[0.54, 0.35], [0.9, 0.05]]] },
  學: { w: 1, s: [[[0.27, 0.99], [0.1, 0.95], [0.1, 0.6], [0.3, 0.6]], [[0.1, 0.84], [0.27, 0.84]], [[0.1, 0.72], [0.27, 0.72]], [[0.73, 0.99], [0.9, 0.95], [0.9, 0.6], [0.7, 0.6]], [[0.9, 0.84], [0.73, 0.84]], [[0.9, 0.72], [0.73, 0.72]], [[0.38, 0.98], [0.62, 0.84]], [[0.62, 0.98], [0.38, 0.84]], [[0.38, 0.8], [0.62, 0.65]], [[0.62, 0.8], [0.38, 0.65]], [[0.06, 0.44], [0.06, 0.53], [0.94, 0.53], [0.94, 0.44]], [[0.26, 0.45], [0.72, 0.45], [0.52, 0.35]], [[0.52, 0.35], [0.52, 0.02], [0.42, 0.07]], [[0.08, 0.25], [0.92, 0.25]]] },
  // 駅と病院の看板の漢字（大岡山駅・中央改札・東急病院）
  岡: { w: 1, s: [[[0.1, 0], [0.1, 0.94], [0.9, 0.94], [0.9, 0.06], [0.8, 0]], [[0.33, 0.84], [0.4, 0.74]], [[0.67, 0.84], [0.6, 0.74]], [[0.24, 0.68], [0.76, 0.68]], [[0.5, 0.68], [0.5, 0.18]], [[0.28, 0.48], [0.28, 0.18], [0.72, 0.18]], [[0.72, 0.48], [0.72, 0.18]]] },
  山: { w: 1, s: [[[0.5, 0.96], [0.5, 0.06]], [[0.12, 0.66], [0.12, 0.06], [0.88, 0.06]], [[0.88, 0.66], [0.88, 0.06]]] },
  駅: { w: 1, s: [[[0.06, 0.95], [0.06, 0.34]], [[0.06, 0.95], [0.42, 0.95]], [[0.06, 0.79], [0.38, 0.79]], [[0.06, 0.63], [0.38, 0.63]], [[0.22, 0.95], [0.22, 0.47]], [[0.06, 0.47], [0.44, 0.47], [0.44, 0.07], [0.37, 0.02]], [[0.1, 0.31], [0.08, 0.18]], [[0.18, 0.31], [0.17, 0.18]], [[0.26, 0.31], [0.26, 0.18]], [[0.34, 0.31], [0.35, 0.18]], [[0.55, 0.92], [0.93, 0.92], [0.93, 0.67], [0.55, 0.67]], [[0.55, 0.92], [0.55, 0.45], [0.49, 0.04]], [[0.67, 0.67], [0.98, 0.04]]] },
  中: { w: 1, s: [[[0.14, 0.76], [0.86, 0.76], [0.86, 0.36], [0.14, 0.36], [0.14, 0.76]], [[0.5, 0.98], [0.5, 0.02]]] },
  央: { w: 1, s: [[[0.2, 0.46], [0.2, 0.78], [0.8, 0.78], [0.8, 0.46]], [[0.04, 0.46], [0.96, 0.46]], [[0.5, 0.98], [0.5, 0.46], [0.12, 0.03]], [[0.54, 0.4], [0.94, 0.03]]] },
  改: { w: 1, s: [[[0.06, 0.9], [0.38, 0.9], [0.38, 0.62], [0.08, 0.62], [0.08, 0.12], [0.42, 0.27]], [[0.66, 0.98], [0.54, 0.62]], [[0.6, 0.78], [0.97, 0.78]], [[0.88, 0.78], [0.56, 0.03]], [[0.64, 0.48], [0.98, 0.03]]] },
  札: { w: 1, s: [[[0.04, 0.72], [0.46, 0.72]], [[0.25, 0.98], [0.25, 0]], [[0.24, 0.64], [0.04, 0.26]], [[0.27, 0.55], [0.44, 0.42]], [[0.62, 0.95], [0.62, 0.12], [0.69, 0.05], [0.98, 0.05], [0.98, 0.26]]] },
  急: { w: 1, s: [[[0.42, 0.98], [0.24, 0.78]], [[0.35, 0.88], [0.74, 0.88], [0.62, 0.74]], [[0.2, 0.74], [0.8, 0.74], [0.8, 0.42], [0.2, 0.42]], [[0.24, 0.58], [0.8, 0.58]], [[0.12, 0.3], [0.05, 0.12]], [[0.3, 0.33], [0.3, 0.06], [0.74, 0.06], [0.78, 0.17]], [[0.5, 0.32], [0.56, 0.22]], [[0.8, 0.32], [0.93, 0.14]]] },
  病: { w: 1, s: [[[0.5, 1], [0.5, 0.9]], [[0.2, 0.9], [0.96, 0.9]], [[0.2, 0.9], [0.2, 0.4], [0.04, 0]], [[0.04, 0.76], [0.12, 0.68]], [[0.03, 0.56], [0.12, 0.5]], [[0.32, 0.75], [0.92, 0.75]], [[0.38, 0.61], [0.38, 0.02]], [[0.38, 0.61], [0.87, 0.61], [0.87, 0.06], [0.8, 0.02]], [[0.62, 0.75], [0.62, 0.46], [0.47, 0.3]], [[0.64, 0.42], [0.78, 0.29]]] },
  院: { w: 1, s: [[[0.08, 0.98], [0.08, 0]], [[0.08, 0.98], [0.26, 0.98], [0.16, 0.72], [0.28, 0.55], [0.21, 0.42], [0.12, 0.42]], [[0.68, 1], [0.68, 0.92]], [[0.4, 0.84], [0.4, 0.92], [0.96, 0.92], [0.96, 0.84]], [[0.52, 0.72], [0.84, 0.72]], [[0.4, 0.52], [0.98, 0.52]], [[0.58, 0.52], [0.51, 0.19], [0.38, 0.04]], [[0.76, 0.52], [0.76, 0.09], [0.98, 0.09], [0.98, 0.2]]] },
  // 駅の案内と交番の看板の漢字（南口・北口・駅前交番）と矢印（< は ←、> は →）
  南: { w: 1, s: [[[0.06, 0.86], [0.94, 0.86]], [[0.5, 1], [0.5, 0.72]], [[0.14, 0.72], [0.14, 0]], [[0.14, 0.72], [0.86, 0.72], [0.86, 0.06], [0.78, 0]], [[0.36, 0.64], [0.42, 0.54]], [[0.64, 0.64], [0.58, 0.54]], [[0.26, 0.47], [0.74, 0.47]], [[0.3, 0.28], [0.7, 0.28]], [[0.5, 0.47], [0.5, 0.04]]] },
  北: { w: 1, s: [[[0.38, 0.96], [0.38, 0.04]], [[0.08, 0.64], [0.38, 0.64]], [[0.04, 0.2], [0.38, 0.34]], [[0.64, 0.96], [0.64, 0.12], [0.7, 0.05], [0.96, 0.05], [0.96, 0.2]], [[0.64, 0.6], [0.94, 0.76]]] },
  口: { w: 0.86, s: [[[0.06, 0.84], [0.06, 0.08]], [[0.06, 0.84], [0.8, 0.84], [0.8, 0.08]], [[0.06, 0.16], [0.8, 0.16]]] },
  前: { w: 1, s: [[[0.3, 0.98], [0.38, 0.86]], [[0.7, 0.98], [0.62, 0.86]], [[0.04, 0.82], [0.96, 0.82]], [[0.12, 0.66], [0.12, 0.02]], [[0.12, 0.66], [0.48, 0.66], [0.48, 0.06], [0.42, 0]], [[0.12, 0.46], [0.48, 0.46]], [[0.12, 0.27], [0.48, 0.27]], [[0.67, 0.64], [0.67, 0.2]], [[0.86, 0.72], [0.86, 0.06], [0.78, 0]]] },
  交: { w: 1, s: [[[0.5, 1], [0.5, 0.88]], [[0.06, 0.82], [0.94, 0.82]], [[0.36, 0.7], [0.18, 0.52]], [[0.64, 0.7], [0.82, 0.52]], [[0.3, 0.5], [0.92, 0.02]], [[0.7, 0.5], [0.08, 0.02]]] },
  番: { w: 1, s: [[[0.76, 0.99], [0.28, 0.92]], [[0.3, 0.88], [0.36, 0.82]], [[0.7, 0.88], [0.64, 0.82]], [[0.08, 0.76], [0.92, 0.76]], [[0.5, 0.92], [0.5, 0.52]], [[0.47, 0.73], [0.12, 0.52]], [[0.53, 0.73], [0.88, 0.52]], [[0.2, 0.46], [0.2, 0]], [[0.2, 0.46], [0.8, 0.46], [0.8, 0]], [[0.2, 0.25], [0.8, 0.25]], [[0.2, 0.04], [0.8, 0.04]], [[0.5, 0.46], [0.5, 0.04]]] },
  // 店の看板の漢字（中華菜房 四川屋台）
  四: { w: 1, s: [[[0.08, 0.86], [0.08, 0.04]], [[0.08, 0.86], [0.92, 0.86], [0.92, 0.04]], [[0.08, 0.1], [0.92, 0.1]], [[0.38, 0.86], [0.36, 0.6], [0.22, 0.38]], [[0.62, 0.86], [0.62, 0.5], [0.68, 0.42], [0.84, 0.42]]] },
  川: { w: 1, s: [[[0.2, 0.94], [0.2, 0.42], [0.08, 0.04]], [[0.5, 0.86], [0.5, 0.16]], [[0.86, 0.98], [0.86, 0.02]]] },
  屋: { w: 1, s: [[[0.14, 0.92], [0.86, 0.92], [0.86, 0.76], [0.14, 0.76]], [[0.14, 0.92], [0.14, 0.4], [0.04, 0.02]], [[0.26, 0.64], [0.9, 0.64]], [[0.54, 0.64], [0.36, 0.46], [0.84, 0.48]], [[0.72, 0.56], [0.84, 0.44]], [[0.58, 0.44], [0.58, 0.06]], [[0.32, 0.26], [0.86, 0.26]], [[0.22, 0.06], [0.96, 0.06]]] },
  台: { w: 1, s: [[[0.48, 0.98], [0.16, 0.62], [0.88, 0.66]], [[0.66, 0.84], [0.84, 0.64]], [[0.2, 0.48], [0.2, 0.02]], [[0.2, 0.48], [0.8, 0.48], [0.8, 0.02]], [[0.2, 0.07], [0.8, 0.07]]] },
  華: { w: 1, s: [[[0.06, 0.88], [0.94, 0.88]], [[0.3, 0.98], [0.3, 0.8]], [[0.7, 0.98], [0.7, 0.8]], [[0.16, 0.72], [0.84, 0.72]], [[0.04, 0.56], [0.96, 0.56]], [[0.16, 0.4], [0.84, 0.4]], [[0.04, 0.24], [0.96, 0.24]], [[0.5, 0.8], [0.5, 0]], [[0.3, 0.72], [0.3, 0.4]], [[0.7, 0.72], [0.7, 0.4]]] },
  菜: { w: 1, s: [[[0.06, 0.88], [0.94, 0.88]], [[0.3, 0.98], [0.3, 0.8]], [[0.7, 0.98], [0.7, 0.8]], [[0.84, 0.76], [0.16, 0.66]], [[0.28, 0.62], [0.34, 0.54]], [[0.5, 0.64], [0.52, 0.54]], [[0.76, 0.64], [0.68, 0.54]], [[0.06, 0.44], [0.94, 0.44]], [[0.5, 0.56], [0.5, 0]], [[0.47, 0.42], [0.1, 0.1]], [[0.53, 0.42], [0.9, 0.1]]] },
  房: { w: 1, s: [[[0.5, 1], [0.52, 0.9]], [[0.2, 0.86], [0.88, 0.86]], [[0.2, 0.74], [0.84, 0.74], [0.84, 0.6], [0.2, 0.6]], [[0.2, 0.86], [0.2, 0.42], [0.06, 0.02]], [[0.6, 0.54], [0.62, 0.46]], [[0.32, 0.44], [0.94, 0.44]], [[0.54, 0.44], [0.46, 0.18], [0.3, 0.04]], [[0.52, 0.3], [0.84, 0.3], [0.82, 0.06], [0.72, 0.04]]] },
  // 指圧の看板（あんのん指圧鍼灸）：ひらがなは線の折れ線で丸く
  あ: { w: 1, s: [[[0.16, 0.78], [0.76, 0.81]], [[0.42, 0.96], [0.44, 0.5], [0.53, 0.05]], [[0.68, 0.6], [0.47, 0.3], [0.27, 0.12], [0.13, 0.17], [0.16, 0.37], [0.42, 0.52], [0.72, 0.52], [0.9, 0.36], [0.84, 0.14], [0.62, 0.04]]] },
  ん: { w: 1, s: [[[0.46, 0.96], [0.1, 0.04]], [[0.1, 0.04], [0.3, 0.42], [0.46, 0.5], [0.55, 0.36], [0.56, 0.16], [0.66, 0.05], [0.84, 0.1], [0.95, 0.32]]] },
  の: { w: 1, s: [[[0.56, 0.74], [0.44, 0.38], [0.32, 0.14], [0.17, 0.14], [0.08, 0.38], [0.17, 0.7], [0.44, 0.88], [0.75, 0.83], [0.93, 0.56], [0.86, 0.22], [0.62, 0.05]]] },
  指: { w: 1, s: [[[0.04, 0.7], [0.36, 0.72]], [[0.22, 0.98], [0.22, 0.08], [0.12, 0.12]], [[0.04, 0.3], [0.38, 0.48]], [[0.5, 0.98], [0.5, 0.62], [0.62, 0.56], [0.94, 0.56], [0.94, 0.66]], [[0.88, 0.92], [0.52, 0.78]], [[0.54, 0.46], [0.54, 0.02]], [[0.54, 0.46], [0.9, 0.46], [0.9, 0.02]], [[0.54, 0.24], [0.9, 0.24]], [[0.54, 0.04], [0.9, 0.04]]] },
  圧: { w: 1, s: [[[0.12, 0.9], [0.94, 0.9]], [[0.16, 0.9], [0.14, 0.4], [0.04, 0.02]], [[0.32, 0.58], [0.86, 0.58]], [[0.58, 0.78], [0.58, 0.08]], [[0.24, 0.08], [0.96, 0.08]]] },
  鍼: { w: 1, s: [[[0.24, 0.98], [0.04, 0.7]], [[0.24, 0.98], [0.44, 0.74]], [[0.12, 0.68], [0.36, 0.68]], [[0.08, 0.5], [0.4, 0.5]], [[0.24, 0.68], [0.24, 0.08]], [[0.12, 0.36], [0.16, 0.24]], [[0.36, 0.36], [0.32, 0.24]], [[0.04, 0.06], [0.42, 0.14]], [[0.56, 0.86], [0.56, 0.44], [0.48, 0.06]], [[0.56, 0.86], [0.96, 0.86]], [[0.62, 0.7], [0.84, 0.7]], [[0.63, 0.56], [0.63, 0.36], [0.82, 0.36], [0.82, 0.56], [0.63, 0.56]], [[0.82, 0.98], [0.86, 0.6], [0.98, 0.04]], [[0.66, 0.16], [0.96, 0.46]], [[0.9, 0.98], [0.96, 0.92]]] },
  灸: { w: 1, s: [[[0.4, 0.98], [0.14, 0.66]], [[0.36, 0.88], [0.72, 0.88], [0.42, 0.56]], [[0.48, 0.76], [0.88, 0.56]], [[0.5, 0.52], [0.5, 0.26], [0.12, 0.02]], [[0.5, 0.26], [0.9, 0.02]], [[0.22, 0.44], [0.3, 0.32]], [[0.78, 0.44], [0.7, 0.32]]] },
  // セブン-イレブンの立て看板・のぼりの漢字（酒・銀行・最短 20 分）と、印の ELEVEn の小文字の n
  酒: { w: 1, s: [[[0.1, 0.9], [0.18, 0.8]], [[0.06, 0.64], [0.16, 0.56]], [[0.04, 0.12], [0.2, 0.42]], [[0.3, 0.92], [0.98, 0.92]], [[0.36, 0.78], [0.36, 0.02]], [[0.36, 0.78], [0.92, 0.78], [0.92, 0.02]], [[0.55, 0.92], [0.55, 0.62], [0.45, 0.52]], [[0.73, 0.92], [0.73, 0.6], [0.83, 0.55]], [[0.36, 0.36], [0.92, 0.36]], [[0.36, 0.05], [0.92, 0.05]]] },
  銀: { w: 1, s: [[[0.24, 0.98], [0.04, 0.7]], [[0.24, 0.98], [0.44, 0.74]], [[0.12, 0.68], [0.36, 0.68]], [[0.08, 0.5], [0.4, 0.5]], [[0.24, 0.68], [0.24, 0.08]], [[0.12, 0.36], [0.16, 0.24]], [[0.36, 0.36], [0.32, 0.24]], [[0.04, 0.06], [0.42, 0.14]], [[0.56, 0.92], [0.56, 0.08], [0.74, 0.18]], [[0.56, 0.92], [0.9, 0.92], [0.9, 0.5], [0.56, 0.5]], [[0.56, 0.71], [0.9, 0.71]], [[0.66, 0.48], [0.98, 0.04]], [[0.94, 0.42], [0.8, 0.3]]] },
  行: { w: 1, s: [[[0.3, 0.98], [0.08, 0.74]], [[0.3, 0.7], [0.06, 0.42]], [[0.2, 0.56], [0.2, 0.02]], [[0.48, 0.86], [0.92, 0.86]], [[0.44, 0.6], [0.98, 0.6]], [[0.74, 0.6], [0.74, 0.04], [0.64, 0.1]]] },
  最: { w: 1, s: [[[0.24, 0.98], [0.76, 0.98], [0.76, 0.72], [0.24, 0.72], [0.24, 0.98]], [[0.24, 0.85], [0.76, 0.85]], [[0.04, 0.64], [0.96, 0.64]], [[0.12, 0.64], [0.12, 0.04]], [[0.12, 0.48], [0.42, 0.48]], [[0.12, 0.3], [0.42, 0.3]], [[0.38, 0.64], [0.38, 0.02]], [[0.02, 0.08], [0.48, 0.16]], [[0.56, 0.5], [0.92, 0.5], [0.66, 0.04]], [[0.6, 0.38], [0.98, 0.04]]] },
  短: { w: 1, s: [[[0.18, 0.98], [0.08, 0.78]], [[0.12, 0.84], [0.42, 0.84]], [[0.04, 0.6], [0.46, 0.6]], [[0.25, 0.84], [0.25, 0.6], [0.04, 0.04]], [[0.27, 0.48], [0.46, 0.24]], [[0.52, 0.92], [0.98, 0.92]], [[0.58, 0.78], [0.92, 0.78], [0.92, 0.5], [0.58, 0.5], [0.58, 0.78]], [[0.62, 0.4], [0.68, 0.24]], [[0.88, 0.4], [0.82, 0.24]], [[0.52, 0.06], [0.98, 0.06]]] },
  分: { w: 1, s: [[[0.4, 0.98], [0.06, 0.56]], [[0.6, 0.98], [0.94, 0.56]], [[0.22, 0.48], [0.8, 0.48], [0.76, 0.06], [0.64, 0.02]], [[0.48, 0.48], [0.38, 0.2], [0.14, 0.02]]] },
  n: { w: 0.5, s: [[[0, 0], [0, 0.62]], [[0, 0.42], [0.1, 0.56], [0.25, 0.62], [0.4, 0.58], [0.5, 0.44], [0.5, 0]]] },
  "<": { w: 1, s: [[[0.42, 0.92], [0, 0.5], [0.42, 0.08]], [[0, 0.5], [1, 0.5]]] },
  ">": { w: 1, s: [[[0.58, 0.92], [1, 0.5], [0.58, 0.08]], [[1, 0.5], [0, 0.5]]] },
  ".": { w: 0.06, s: [[[0.03, 0], [0.03, 0.06]]] },
  " ": { w: 0.3, s: [] },
};
const LETTER_GAP = 0.18; // 字と字のあいだ（大文字の高さに対して）
const LETTER_STROKE = 0.075; // 線の太さ（同じく）
const LETTER_DEPTH = 0.04; // 壁からの厚み（m）
const LETTER_OFF = 0.02; // 壁から浮かせる（m）
// 平らな面の上の線分 (x0, y0)→(x1, y1)（面の上の x・y m）を、太さ sw・面から d0〜d1 m 浮いた角材に。
// plane は { P(x, y, d)（面の上の点から外へ d m の点 → [平面の点, 高さ]）, N（面の外向き）, U・V（面の上の x・y の向き。3 次元） }
function planeBar(m, plane, x0, y0, x1, y1, sw, d0, d1, c, side) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return;
  const tx = dx / len, ty = dy / len;
  const e = sw / 2; // 継ぎ目が切れないよう両端を伸ばす
  const ax = x0 - tx * e, ay = y0 - ty * e, bx = x1 + tx * e, by = y1 + ty * e;
  const ox = -ty * (sw / 2), oy = tx * (sw / 2);
  const q = [[ax + ox, ay + oy], [bx + ox, by + oy], [bx - ox, by - oy], [ax - ox, ay - oy]];
  const { P, N, U, V } = plane;
  m.quad([P(q[3][0], q[3][1], d1), P(q[2][0], q[2][1], d1), P(q[1][0], q[1][1], d1), P(q[0][0], q[0][1], d1)], N, c);
  if (d0 === d1) return;
  for (let k = 0; k < 4; k++) {
    const s0 = q[k], s1 = q[(k + 1) % 4];
    const ex = s1[0] - s0[0], ey = s1[1] - s0[1];
    const el = Math.hypot(ex, ey) || 1;
    // 角材の側面の向き：面の上で辺の外向き（ey, -ex）を 3D に
    const nx = ey / el, ny = -ex / el;
    m.quad([P(s0[0], s0[1], d0), P(s1[0], s1[1], d0), P(s1[0], s1[1], d1), P(s0[0], s0[1], d1)], [0, 1, 2].map((i) => U[i] * nx + V[i] * ny), side);
  }
}
// 字の並び text を、面の上の (x, y)（行の左下）から字の高さ size で。字のあいだは gap（m）、kx は横の縮め、stroke は線の太さ
// （size に対して）、shear は斜体（上へ 1 進むと右へ shear）
// （エレベーターのボタンの数字にも使う：campus3dLift）
export function planeText(m, plane, text, x, y, size, opt, c, side) {
  const { gap = size * LETTER_GAP, kx = 1, stroke = LETTER_STROKE, d0 = LETTER_OFF, d1 = LETTER_OFF + LETTER_DEPTH, shear = 0 } = opt;
  const sw = size * stroke;
  let cx = x + sw / 2;
  for (const ch of text) {
    const gl = GLYPHS[ch] || GLYPHS[" "];
    for (const st of gl.s) {
      for (let k = 0; k + 1 < st.length; k++) {
        const [u0, v0] = st[k];
        const [u1, v1] = st[k + 1];
        planeBar(m, plane, cx + (u0 + shear * v0) * size * kx, y + v0 * size, cx + (u1 + shear * v1) * size * kx, y + v1 * size, sw, d0, d1, c, side);
      }
    }
    cx += gl.w * size * kx + gap;
  }
}
// planeText で描いたときの行の幅（m）
export function textWidth(text, size, { gap = size * LETTER_GAP, kx = 1, stroke = LETTER_STROKE } = {}) {
  const gls = [...text].map((ch) => GLYPHS[ch] || GLYPHS[" "]);
  return gls.reduce((s, gl) => s + gl.w * size * kx, 0) + gap * Math.max(0, gls.length - 1) + size * stroke;
}
// 1 行の文字を、壁の上の a→b（host）に。字の幅は大文字の高さ size に比例し、字のあいだを広げ縮めて行の幅に合わせる
// （狭すぎるときは横に縮める）。line なら下の端に行の幅の横線
function addLetters(m, l, host, g0, c) {
  const { a, u, n, L } = host;
  const z0 = g0 + l.z;
  const plane = {
    P: (x, y, d) => [[a[0] + u[0] * x + n[0] * d, a[1] + u[1] * x + n[1] * d], z0 + y],
    N: [n[0], n[1], 0], U: [u[0], u[1], 0], V: [0, 0, 1],
  };
  // Shop-window lettering is flat vinyl. Fit the cap height to the surveyed line.
  const print = l.font === "serif" ? textCells(l.text, l.size, { serif: true }) : null;
  if (print?.rects.length) {
    const bottom = Math.min(...print.rects.map(r => r[1]));
    const top = Math.max(...print.rects.map(r => r[1] + r[3]));
    const P = (x, y) => plane.P(x * L / print.w, (y - bottom) * l.size / (top - bottom), 0.003);
    for (const [x, y, w, h] of print.rects) m.quad([P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], plane.N, c);
    return;
  }
  const glyphs = [...l.text].map((ch) => GLYPHS[ch] || GLYPHS[" "]);
  const sw = l.size * LETTER_STROKE;
  const natural = glyphs.reduce((s, gl) => s + gl.w, 0) * l.size + sw;
  const gaps = glyphs.length - 1;
  let gap = gaps ? (L - natural) / gaps : 0;
  let kx = 1;
  if (gap < l.size * 0.05) {
    gap = l.size * 0.05;
    kx = (L - gap * gaps - sw) / (natural - sw);
  }
  const side2 = c.map((v, i) => (i < 3 ? v * 0.82 : v));
  planeText(m, plane, l.text, 0, 0, l.size, { gap, kx }, c, side2);
  if (l.line) planeBar(m, plane, 0, 0, L, 0, sw, LETTER_OFF, LETTER_OFF + LETTER_DEPTH, c, side2);
}

// 看板（sign）：板（厚さのある箱。前の面は style の色、ステンレスは縁つき）と脚、前の面の文字・区切りの線・Science Tokyo の印。
// 文字は面から浮いた細い角材（ステンレスは暗い切り文字、白い板は薄い灰色）。脚は板の両端から板の面のまま地面まで（1 本ならまん中）
const SIGN_TEXT_DEPTH = 0.012;
const NOTICE_BAND = 0.3; // お知らせの看板（notice）の緑の帯の高さ（板の高さに対して）
const SIGN_RIM = 0.025; // ステンレスの看板の前の面の縁の幅
// 校章（Science Tokyo のシンボルマーク）：大学のサイトのヘッダーの SVG の 3 つの形を折れ線にしたもの。高さ 1・左下が 0,0。
// 上下の帯（ink：看板では磨いたステンレスで暗く映る）と、上の帯の左の下から下の帯の右の上へ渡る明るい帯（swoosh）。幅は高さの 0.7225 倍
const LOGO_SHAPES = [
  { fill: "ink", pts: [[0.722, 1], [0.573, 0.993], [0.434, 0.972], [0.307, 0.94], [0.193, 0.898], [0.095, 0.848], [0.014, 0.79], [0.01, 0.787], [0.007, 0.783], [0.004, 0.778], [0.002, 0.773], [0, 0.767], [0, 0.761], [0, 0.539], [0.003, 0.545], [0.011, 0.553], [0.114, 0.623], [0.226, 0.677], [0.345, 0.716], [0.468, 0.742], [0.594, 0.756], [0.722, 0.76]] },
  { fill: "ink", pts: [[0.722, 0.272], [0.722, 0.495], [0.722, 0.493], [0.719, 0.491], [0.715, 0.489], [0.71, 0.488], [0.703, 0.487], [0.696, 0.486], [0.564, 0.472], [0.436, 0.449], [0.314, 0.415], [0.199, 0.372], [0.094, 0.321], [0, 0.262], [0, 0], [0.087, 0.055], [0.185, 0.106], [0.29, 0.151], [0.4, 0.19], [0.513, 0.22], [0.626, 0.241], [0.631, 0.242], [0.642, 0.244], [0.657, 0.246], [0.671, 0.248], [0.683, 0.25], [0.69, 0.251], [0.695, 0.251], [0.701, 0.252], [0.707, 0.254], [0.713, 0.257], [0.718, 0.26], [0.721, 0.265], [0.722, 0.269]] },
  { fill: "swoosh", pts: [[0.722, 0.495], [0.718, 0.504], [0.707, 0.514], [0.644, 0.555], [0.575, 0.591], [0.501, 0.622], [0.423, 0.649], [0.341, 0.671], [0.255, 0.688], [0.211, 0.671], [0.169, 0.652], [0.128, 0.631], [0.087, 0.607], [0.048, 0.581], [0.011, 0.553], [0.003, 0.545], [0, 0.539], [0.002, 0.534], [0.012, 0.532], [0.071, 0.524], [0.132, 0.513], [0.195, 0.499], [0.259, 0.481], [0.322, 0.46], [0.384, 0.436], [0.434, 0.448], [0.485, 0.459], [0.537, 0.468], [0.589, 0.476], [0.642, 0.482], [0.696, 0.486], [0.703, 0.487], [0.71, 0.488], [0.715, 0.489], [0.719, 0.491], [0.722, 0.493]] },
];
function addSign(m, f, groundAt, cols0, tint0, finishes, highlight, afterDark) {
  // セブン-イレブンの看板（seven・sevenstand）は中から光る看板：昼の色のまま、光を受けない色（アルファ 0.5）で描く
  // 地下の看板（lit。駅のホーム）も光を受けない色
  const glowSign = f.lit || f.style === "seven" || f.style === "sevenstand";
  const cols = glowSign ? COLORS.light : cols0;
  const tint = f.junctionShade && !afterDark ? c=>tint0([c[0]*.483,c[1]*.439,c[2]*.408,.5]) :
    f.southDirectory ? c=>[...tint0(c).slice(0,3),126/255] :
    glowSign ? (c) => { const t = tint0(c); return [t[0], t[1], t[2], 0.5]; } : tint0; // 選んだときの色の混ぜ（tint0）はそのまま
  const g = f.elev != null ? f.elev : groundAt(f.romancePost || f.assemblyRef || f.coords[0]); // 案内矢印は支柱の足元を共通の基準にする
  if (!Number.isFinite(g)) return;
  if(f.storeSign)return storeSign(m,f,g,finishes);
  if(f.coopStand)return coopLetter(m,g);
  const fr = signFrame(f);
  const W = f.width, H = f.height, T = f.thickness;
  const white = f.style === "white";
  const notice = f.style === "notice"; // 白い板の上に緑の帯（帯の中の行は白い字）
  const dark = f.style === "dark" || f.style === "red"; // 黒い板（red は赤い板）に白い字（店の看板。縁なし）
  const cream = f.style === "cream"; // クリーム色の板に赤い字（中華料理店の看板。縁なし）
  const greenBoard = f.style === "green"; // 緑の板に白い字（のぼり）
  const hazard = f.style === "hazard"; // 黄色と黒の斜めの縞（字は黒）
  const seven = f.style === "seven" || f.style === "sevenstand"; // セブン-イレブン：白い板に帯（店先の看板・立て看板）
  const bronze = f.style === "bronze"; // 青さびのブロンズの銘板：浮き出た暗い字と縁、ふちはすれて明るい、さびの流れの筋
  const board = f.style === "red" ? "redPanel" : "signDark";
  const nightFascia = afterDark && f.relief === "facadeWordmark";
  const faceColor = nightFascia ? "#242830" : f.face;
  const face = faceColor ? tint(rgba(faceColor)) : tint(rgba(cols[bronze ? "verdigris" : hazard ? "hazardYellow" : cream ? "creamFace" : greenBoard ? "sevenGreen" : seven ? "plateFace" : dark ? board : white || notice ? "plateFace" : "signFace"]));
  const side = tint(rgba(cols[bronze ? "verdigrisSide" : hazard ? "hazardBlack" : cream ? "creamSide" : greenBoard ? "sevenGreen" : seven ? "plateFace" : dark ? board : white ? "plateText" : "signSide"]));
  const ink = tint(rgba(cols[bronze ? "bronzeInk" : hazard ? "hazardBlack" : cream ? "redPanel" : greenBoard ? "plateFace" : seven ? "signText" : dark ? "plateFace" : white ? "plateText" : "signText"]));
  const inkSide = bronze ? tint(rgba(cols.bronzeEdge)) : ink.map((v, i) => (i < 3 ? v * 0.8 : v));
  const at = (x, y, d) => {
    const [p, z] = fr.at(x, y, d);
    return [p, g + z];
  };
  // 丸い柱に巻いた看板（wrap：半径 m。2026-11-12）：板は描かず、面の色（face）の帯と字・四角・絵を円柱の面に
  if (f.wrap) {
    const R = f.wrap;
    const atW = (x, y, d) => {
      const phi = (x - W / 2) / R;
      const [c, cz] = fr.at(W / 2, y, -R);
      const k = R + d;
      const dx = Math.sin(phi) * fr.ex[0] + Math.cos(phi) * fr.n[0], dy = Math.sin(phi) * fr.ex[1] + Math.cos(phi) * fr.n[1];
      return [[c[0] + k * dx, c[1] + k * dy], g + cz];
    };
    const nW = (x) => {
      const phi = (x - W / 2) / R;
      return [Math.sin(phi) * fr.ex[0] + Math.cos(phi) * fr.n[0], Math.sin(phi) * fr.ex[1] + Math.cos(phi) * fr.n[1], 0];
    };
    if (f.face) {
      const K = Math.max(2, Math.ceil(W / 0.08));
      for (let k = 0; k < K; k++) {
        const x0 = (W * k) / K, x1 = (W * (k + 1)) / K;
        m.quad([atW(x0, 0, 0.002), atW(x1, 0, 0.002), atW(x1, H, 0.002), atW(x0, H, 0.002)], nW((x0 + x1) / 2), face);
      }
    }
    addSignInk(m, f, atW, nW, W, H, T, tint, true);
    return;
  }
  const U = [fr.ex[0], fr.ex[1], 0];
  const V = [fr.n[0] * fr.ey[0], fr.n[1] * fr.ey[0], fr.ey[1]];
  const N = [fr.n[0] * fr.en[0], fr.n[1] * fr.en[0], fr.en[1]];
  if(f.relief==="pointLetters"){
    addSignInk(m,f,at,()=>N,W,H,T,tint,false);
    return;
  }
  if(f.relief==="pointArch")return addLogo(m,{P:at,N,U,V,channel:true},f.logo,cols,tint);
  if (f.relief === "facadeWordmark") {
    // Individual channel letters on a rail above the canopy, with daylight between them.
    return addMarketArt(m, f.relief, [at(0, 0, 0), at(W, 0, 0), at(W, H, 0), at(0, H, 0)], N, tint, nightFascia);
  }
  if(f.stationBoard) streetDirectory(m,at,N,afterDark);
  const neg = (v) => v.map((k) => -k);
  // 板：前（d 0）・後ろ（d -T）・上下・左右
  m.quad([at(0, 0, 0), at(W, 0, 0), at(W, H, 0), at(0, H, 0)], N, face);
  m.quad([at(W, 0, -T), at(0, 0, -T), at(0, H, -T), at(W, H, -T)], neg(N), side);
  m.quad([at(0, H, 0), at(W, H, 0), at(W, H, -T), at(0, H, -T)], V, side);
  m.quad([at(W, 0, 0), at(0, 0, 0), at(0, 0, -T), at(W, 0, -T)], neg(V), side);
  m.quad([at(0, 0, -T), at(0, 0, 0), at(0, H, 0), at(0, H, -T)], neg(U), side);
  m.quad([at(W, 0, 0), at(W, 0, -T), at(W, H, -T), at(W, H, 0)], U, side);
  if(f.gateBoard)return gateBoard(m,f,at,N,afterDark?1:0);
  if(f.southDirectory){
    const edge=(x,h,d)=>at(-d,x,-h-T*.5);
    addSignInk(m,{texts:[{t:"South Bldg. 2",x:.821,y:-.02,h:.045,c:"#f0ebe0",b:600}]},
      edge,()=>neg(U),H,T,0,tint,false);
    m.quad([at(-.003,H-.176,-T),at(-.003,H-.176,0),at(-.003,H,0),at(-.003,H,-T)],neg(U),tint(rgba("#23438b")));
  }
  if(f.stationScreen)displayEnclosure(m,f,at,V,addBeam);
  // 脚：板の両端（1 本ならまん中）から、板の面のまま地面の 0.1m 下まで（角材）
  const yGround = -(f.z + 0.1) / (fr.ey[1] || 1);
  if(f.w5Caution)warningPlinth(m,g);
  else if(f.courtStand)courtStand(m,f,g);
  else for (let k = 0; k < f.legs; k++) {
    const x = f.legs === 1 ? W / 2 : 0.025 + ((W - 0.05) * k) / (f.legs - 1);
    addBeam(m, at(x, 0.05, -T / 2), at(x, yGround, -T / 2), 0.045, side);
  }
  const plane = { P: at, N, U, V };
  const d0 = 0, d1 = SIGN_TEXT_DEPTH;
  // ステンレスの縁（前の面のふちを少し浮かせて）
  if (!white && !dark && !cream && !seven && !greenBoard && !hazard && !bronze) {
    const r = SIGN_RIM / 2;
    for (const [x0, y0, x1, y1] of [[r, r, W - r, r], [W - r, r, W - r, H - r], [W - r, H - r, r, H - r], [r, H - r, r, r]]) planeBar(m, plane, x0, y0, x1, y1, SIGN_RIM, 0, 0.006, side, side);
  }
  // ブロンズの銘板：さびの流れ（上から下へ明るい筋。位置・長さは決まった乱数）と、浮き出た縁（字と同じ暗いブロンズ、ふちは明るい）
  if (bronze) {
    const streak = tint(rgba(cols.verdigrisStreak));
    const n = Math.max(4, Math.round(W / 0.09));
    for (let k = 0; k < n; k++) {
      const x = 0.04 + (W - 0.08) * ((k + 0.2 + 0.6 * leafHash(k, W, 3.1)) / n);
      const w = 0.012 + 0.03 * leafHash(k, H, 7.7);
      const y0 = H * (0.15 + 0.55 * leafHash(k, 1.3, W));
      const c = mix(face, streak, 0.35 + 0.4 * leafHash(k, 9.2, H));
      m.quad([at(x, y0, 0.0015), at(x + w, y0, 0.0015), at(x + w, H - 0.03, 0.0015), at(x, H - 0.03, 0.0015)], N, c);
    }
    const r = Math.min(0.03, H * 0.08);
    for (const [x0, y0, x1, y1] of [[r / 2, r / 2, W - r / 2, r / 2], [W - r / 2, r / 2, W - r / 2, H - r / 2], [W - r / 2, H - r / 2, r / 2, H - r / 2], [r / 2, H - r / 2, r / 2, r / 2]]) planeBar(m, plane, x0, y0, x1, y1, r, 0, 0.012, ink, inkSide);
  }
  // お知らせの看板の緑の帯：上の NOTICE_BAND の割合（ふちを少しあける）
  const bandY = H * (1 - NOTICE_BAND);
  if (notice) {
    const green = tint(rgba(f.bandColor === "blue" ? cols.blueMat : cols.noticeGreen));
    m.quad([at(0.02, bandY, 0.003), at(W - 0.02, bandY, 0.003), at(W - 0.02, H - 0.02, 0.003), at(0.02, H - 0.02, 0.003)], N, green);
  }
  const plateWhite = tint(rgba(cols.plateFace));
  // セブン-イレブン：店先の看板はオレンジ・緑・赤の 3 本の帯（上から）。立て看板は下に緑と赤の帯（中の行は白い字）と、上のふちのオレンジの灯
  const sevenBands = [];
  if (f.style === "seven") sevenBands.push([0.66, 0.8, "sevenOrange"], [0.43, 0.57, "sevenGreen"], [0.2, 0.34, "sevenRed"]);
  if (f.style === "sevenstand") sevenBands.push([0.25, 0.45, "sevenGreen"], [0.03, 0.23, "sevenRed"]);
  const fasciaLogo = f.style === "seven" && f.logo?.[3] === "seven" ? f.logo : null;
  const margin = f.style === "sevenstand" ? .03 : 0;
  // 正面の電飾看板は、中央の白い銘板の左右で三色帯が途切れる。
  const spans = fasciaLogo
    ? [[0, Math.max(0, fasciaLogo[0] - .63 * fasciaLogo[2])], [Math.min(W, fasciaLogo[0] + 1.63 * fasciaLogo[2]), W]]
    : [[margin, W - margin]];
  for (const [y0, y1, k] of sevenBands) for (const [x0, x1] of spans) {
    if (x1 <= x0) continue;
    m.quad([at(x0, H * y0, 0.003), at(x1, H * y0, 0.003), at(x1, H * y1, 0.003), at(x0, H * y1, 0.003)], N, tint(rgba(cols[k])));
  }
  if (f.style === "sevenstand") {
    const lamp = tint(rgba(cols.sevenLamp));
    const n = Math.max(3, Math.round(W / 0.09));
    for (let k = 0; k < n; k++) {
      const x = 0.05 + ((W - 0.1) * (k + 0.5)) / n;
      planeBar(m, plane, x - 0.018, H - 0.035, x + 0.018, H - 0.035, 0.036, 0.003, 0.03, lamp, lamp);
    }
  }
  // 黄色と黒の縞：幅 0.18m の黒い平行四辺形を 0.36m おきに（右へ倒す）
  if (hazard) {
    const blk = tint(rgba(cols.hazardBlack));
    const lean = Math.min(H, 0.3), bw = 0.18;
    for (let x = 0.06; x + bw + lean <= W - 0.02; x += 0.36) m.quad([at(x, 0, 0.003), at(x + bw, 0, 0.003), at(x + bw + lean, H, 0.003), at(x + lean, H, 0.003)], N, blk);
  }
  const inSevenBand = (y) => f.style === "sevenstand" && y < H * 0.45 - 0.005;
  // 漢字の行は線を少し太く。緑の帯の中の行は白
  if(f.plazaPlate) {
    const top=f.plazaPlate==="garden"?0:.5;
    const face=[[.025,.025],[W-.025,.025],[W-.025,H-.025],[.025,H-.025]].map(([x,y])=>at(x,y,.004));
    if(!finishes.has(GATE_ATLAS))finishes.set(GATE_ATLAS,[]);
    const shade=afterDark && !highlight[3]?[.073,.085,.096,.49]:highlight;
    finishes.get(GATE_ATLAS).push({face,normal:N,highlight:shade,uvRect:[.001,top+.002,.999,top+.498]});
  }
  // Generated directory plates may contain only printed text and
  // symbols. As with panels below, both relief lists are optional.
  for (const l of f.plazaPlate ? [] : (f.lines || [])) {
    const inBand = (notice && l.y >= bandY - 0.005) || inSevenBand(l.y);
    // ブロンズの銘板の字は太く・高く浮き出た鋳物の字
    const kanji = [...l.text].some((ch) => ch > "~");
    const stroke = bronze ? (kanji ? 0.15 : 0.12) : kanji ? 0.085 : LETTER_STROKE;
    planeText(m, plane, l.text, l.x, l.y, l.size, { stroke, kx: l.kx || 1, d0, d1: bronze ? 0.016 : d1 }, inBand ? plateWhite : ink, inBand ? plateWhite : inkSide);
  }
  if(!f.plazaPlate)for (const r of f.rules || []) planeBar(m, plane, r[0], r[1], r[2], r[3], 0.008, d0, d1, ink, inkSide);
  // 校章：形ごとに面の上の平らな多角形（面から少し浮かせる）。明るい帯はステンレスの看板では白く、白い板では板より少し暗く
  // Circular white line around the small printed symbol on the red
  // west-facing panel (S__47104030). Not part of the raised fascia.
  if(f.pointDelivery){
    const dot=tint(rgba("#fff5e4"));
    for(let j=0;j<32;j++){
      const s=j*Math.PI/16,t=(j+1)*Math.PI/16;
      planeBar(m,plane,.475+.255*Math.cos(s),.592+.255*Math.sin(s),
        .475+.255*Math.cos(t),.592+.255*Math.sin(t),.012,.003,.005,dot,dot);
    }
  }
  if (f.logo && f.logo[3]) addLogo(m, plane, f.logo, cols, tint);
  // （印も、光る看板では cols・tint が昼の色・光を受けない色）
  else if (f.logo) {
    const [lx, ly, lh] = f.logo;
    const swoosh = tint(rgba(cols[white ? "plateSwoosh" : "signSwoosh"]));
    for (const sh of LOGO_SHAPES) {
      const idx = earcut(sh.pts.flat(), null, 2);
      for (const i of idx) {
        const [p, z] = at(lx + sh.pts[i][0] * lh, ly + sh.pts[i][1] * lh, f.plazaPlate?.012:.004);
        m.vert(p, z, N, sh.fill === "ink" ? ink : swoosh);
      }
    }
  }
  // 日本語の字・色の四角・絵（2026-11-12）
  const slips = tsubameMenuLayout(f.print);
  if (slips) {
    if (!finishes.has(TSUBAME_ATLAS)) finishes.set(TSUBAME_ATLAS, []);
    const papers = finishes.get(TSUBAME_ATLAS);
    const edge = tint(rgba("#c4c4bf"));
    const quad = (x0, y0, x1, y1, d) => [at(x0, y0, d), at(x1, y0, d), at(x1, y1, d), at(x0, y1, d)];
    for (const slip of slips) {
      const x = W * slip.left, y = H * (1 - slip.top - slip.height);
      const w = W * slip.width, h = H * slip.height;
      // 札の下と右にホルダーの縁がわずかにのぞく。画面は額の内側に収める。
      m.quad(quad(x - 0.001, y - 0.0025, x + w + 0.002, y + h + 0.001, 0.003), N, edge);
      papers.push({ face: quad(x, y, x + w, y + h, 0.006), normal: N, highlight, uvRect: menuUV(slip.id) });
    }
    if (f.print === "tsubameMenu") {
      const frame = tint(rgba("#cfcec7"));
      for (const [x0, y0, x1, y1] of [[0.008, 0.008, W - 0.008, 0.008], [W - 0.008, 0.008, W - 0.008, H - 0.008],
        [W - 0.008, H - 0.008, 0.008, H - 0.008], [0.008, H - 0.008, 0.008, 0.008]]) {
        planeBar(m, plane, x0, y0, x1, y1, 0.012, 0, 0.010, frame, edge);
      }
    }
  } else if (f.relief || f.print) {
    const face = [[0.025, 0.025], [W - 0.025, 0.025], [W - 0.025, H - 0.025], [0.025, H - 0.025]].map(([x, y]) => at(x, y, 0.002));
    if (Object.hasOwn(SHOP_PRINTS, f.print)) shopFace({ finishes, highlight }, SHOP_PRINTS[f.print], face, N);
    else if (MARKET_ART.has(f.relief)) addMarketArt(m, f.relief, face, N, tint, nightFascia);
    else {
      if (!finishes.has(f.print)) finishes.set(f.print, []);
      finishes.get(f.print).push({ face, normal: N, highlight });
    }
  }
  addSignInk(m, f, at, () => N, W, H, T, tint, false);
}

// 看板の日本語の字（texts）・色の四角（panels）・絵（icons）：面（d 0）の少し前に。back なら後ろの面（d −T）にも左右を入れかえて。
// curved（丸い柱に巻いた看板）なら向き nAt(x) は場所ごと。字・絵の形は campus3dSignText（canvas。なければ字・絵は描かない）
function addSignInk(m, f, at, nAt, W, H, T, tint, curved) {
  if (!f.texts && !f.panels && !f.icons) return;
  const col = (h) => tint(rgba(h));
  const sides = [{ d: 0, back: false }];
  if (f.back && !curved) sides.push({ d: -T, back: true });
  for (const S of sides) {
    const sg = S.back ? -1 : 1;
    const X = (x) => (S.back ? W - x : x);
    const rect = (x0, y0, x1, y1, dz, c) => {
      const d = S.d + sg * dz;
      const n0 = nAt((X(x0) + X(x1)) / 2);
      const nn = S.back ? [-n0[0], -n0[1], -n0[2]] : n0;
      m.quad([at(X(x0), y0, d), at(X(x1), y0, d), at(X(x1), y1, d), at(X(x0), y1, d)], nn, c);
      if(f.relief==="pointLetters"){
        // Channel letters sit directly on the tiled or dark return.
        const depth=-.042,edge=[.35,.313,.28,1],dir=[-nn[1],nn[0],0];
        for(const [x,s] of [[x0,-1],[x1,1]])
          m.quad([at(x,y0,d),at(x,y1,d),at(x,y1,depth),at(x,y0,depth)],dir.map(t=>t*s),edge);
        for(const [y,s] of [[y0,-1],[y1,1]])
          m.quad([at(x0,y,d),at(x1,y,d),at(x1,y,depth),at(x0,y,depth)],[0,0,s],edge);
      }
    };
    for (const [x, y, w, h, c] of f.panels || []) rect(x, y, x + w, y + h, 0.003, col(c));
    for (const t of f.texts || []) {
      const R = textCells(t.t, t.h, { b: t.b ?? 700, led: !!t.led });
      if (!R) continue;
      const sx = t.w && R.w > t.w ? t.w / R.w : 1;
      const x0 = t.a === "c" ? t.x - (R.w * sx) / 2 : t.a === "r" ? t.x - R.w * sx : t.x;
      const c = col(t.c);
      for (const [rx, ry, rw, rh] of R.rects) rect(x0 + rx * sx, t.y + ry, x0 + (rx + rw) * sx, t.y + ry + rh, 0.005, c);
    }
    for (const [k, x, y, h, c] of f.icons || []) {
      const R = iconCells(k, h);
      if (!R) continue;
      const cc = col(c);
      for (const [rx, ry, rw, rh] of R.rects) rect(x + rx, y + ry, x + rx + rw, y + ry + rh, 0.006, cc);
    }
  }
}

// 看板の印（校章でないもの）：[左下の x, y, 高さ, 種類]。mcd マクドナルドの黄色い M（2 つの弧と、まん中で合わさって下へ下りる脚）/
// tokyu 東急の赤い丸と白い逆三角 / tokyustore 東急ストアの赤い四角と白い輪・2 人の頭と腕
export function addLogo(m, plane, logo, cols = COLORS.light, tint = c => c) {
  const [lx, ly, lh, kind] = logo;
  const { P, N } = plane;
  const fill = (pts, col, d) => {
    for (const i of earcut(pts.flat(), null, 2)) {
      const [p, z] = P(lx + pts[i][0] * lh, ly + pts[i][1] * lh, d);
      m.vert(p, z, N, col);
    }
  };
  const circle = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, k) => [cx + r * Math.cos((2 * Math.PI * k) / n), cy + r * Math.sin((2 * Math.PI * k) / n)]);
  const bar = (pts, w, col, d0, d1, side=col) => {
    for (let k = 0; k + 1 < pts.length; k++) planeBar(m, plane, lx + pts[k][0] * lh, ly + pts[k][1] * lh, lx + pts[k + 1][0] * lh, ly + pts[k + 1][1] * lh, w * lh, d0, d1, col, side);
  };
  const white = tint(rgba(cols.plateFace));
  if (kind === "mcd") {
    const yellow = tint(rgba(cols.mcdYellow));
    const arch = Array.from({ length: 17 }, (_, k) => [0.31 - 0.24 * Math.cos((Math.PI * k) / 16), 0.45 + 0.48 * Math.sin((Math.PI * k) / 16)]);
    const left = [[0.07, 0], ...arch, [0.59, 0]];
    const side=plane.channel?tint(rgba("#bd7314")):yellow;
    for(const curve of [left,left.map(([x,y])=>[1.18-x,y])])
      bar(curve, .15, yellow, plane.channel?-.084:.004, .03, side);
  } else if (kind === "tokyu") {
    fill(circle(0.5, 0.5, 0.5), tint(rgba(cols.tokyuRed)), 0.004);
    fill([[0.27, 0.68], [0.52, 0.22], [0.78, 0.68]], white, 0.007);
  } else if (kind === "seven" || kind === "sevenGlass") {
    // セブン-イレブン：白い四角に、オレンジの 7 の横棒と赤い斜めの棒、まん中に緑の ELEVEn（白い帯の上）
    if (kind === "seven") fill([[0, 0], [1, 0], [1, 1], [0, 1]], white, 0.004);
    fill([[0.15, 0.9], [0.86, 0.9], [0.82, 0.73], [0.17, 0.73]], tint(rgba(cols.sevenOrange)), 0.007);
    fill([[0.62, 0.73], [0.82, 0.73], [0.5, 0.07], [0.3, 0.07]], tint(rgba(cols.sevenRed)), 0.007);
    fill([[0.05, 0.33], [0.95, 0.33], [0.95, 0.57], [0.05, 0.57]], white, 0.01);
    const green = tint(rgba(cols.sevenGreen));
    planeText(m, plane, "ELEVEn", lx + 0.12 * lh, ly + 0.37 * lh, 0.17 * lh, { stroke: 0.17, gap: 0.028 * lh, d0: 0.011, d1: 0.016 }, green, green);
  } else if (kind === "tokyustore") {
    fill([[0, 0], [1, 0], [1, 1], [0, 1]], tint(rgba(cols.tokyuRed)), 0.004);
    bar([...circle(0.5, 0.5, 0.34, 24), [0.84, 0.5]], 0.06, white, 0.006, 0.009);
    fill(circle(0.4, 0.62, 0.07, 12), white, 0.008);
    fill(circle(0.6, 0.62, 0.07, 12), white, 0.008);
    bar([[0.3, 0.47], [0.5, 0.3], [0.7, 0.47]], 0.07, white, 0.006, 0.009);
  }
}

// 決まった乱数（0〜1）：位置などの数から
const leafHash = (a, b, c) => {
  const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return h - Math.floor(h);
};
// 壁面緑化（material green）の壁：1m ほどの区画ごとに緑の濃さを変える（葉の茂みのむら。ところどころ赤く・黄色く色づいた葉）。
// 区画の色は平面の位置と高さで決まる（となりの区間とつながる）
function greenWall(m, p, q, bp, bq, tp, tq, n, c) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (L < 1e-3) return;
  const K = Math.max(1, Math.round(L / 0.8));
  const R = Math.max(1, Math.round(Math.max(tp - bp, tq - bq) / 0.7));
  for (let i = 0; i < K; i++) {
    const t0 = i / K, t1 = (i + 1) / K;
    const P0 = [p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0];
    const P1 = [p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1];
    const b0 = bp + (bq - bp) * t0, b1 = bp + (bq - bp) * t1, e0 = tp + (tq - tp) * t0, e1 = tp + (tq - tp) * t1;
    for (let j = 0; j < R; j++) {
      const z0a = b0 + ((e0 - b0) * j) / R, z0b = b0 + ((e0 - b0) * (j + 1)) / R;
      const z1a = b1 + ((e1 - b1) * j) / R, z1b = b1 + ((e1 - b1) * (j + 1)) / R;
      const r = leafHash(Math.round((P0[0] + P1[0]) * 1.3), Math.round((P0[1] + P1[1]) * 1.3), Math.round((z0a + z0b) * 0.8));
      const k = 0.88 + r * 0.22;
      let col = [c[0] * k, c[1] * k, c[2] * k, c[3]];
      if (r > 0.985) col = mix(col, [Math.min(1, c[0] * 1.6), c[1] * 0.85, c[2] * 0.75, c[3]], 0.6);
      else if (r < 0.03) col = mix(col, [Math.min(1, c[0] * 1.3), Math.min(1, c[1] * 1.1), c[2] * 0.75, c[3]], 0.6);
      m.quad([[P0, z0a], [P1, z1a], [P1, z1b], [P0, z0b]], n, col);
    }
  }
}

// 白い施釉れんが（material glazed・ねじれた面）：段の高さ GLAZED_COURSE・長さ GLAZED_BRICK のれんがを一つずつ、少しずつ白さを変えて
// （ところどころ灰色のれんが）。目地は描かない（遠くで点々になる）。色はれんがの段と番号で決まる
const GLAZED_COURSE = 0.12;
const GLAZED_BRICK = 0.3;
const glazedColor = (c, gray, k, b, seed, grayShare) => {
  const r = leafHash(k * 1.37 + seed, b * 0.71, seed * 0.13 + 2.9);
  const r2 = leafHash(b * 1.11 + seed, k * 0.53, 5.3);
  const col = [c[0] * (0.95 + r2 * 0.06), c[1] * (0.95 + r2 * 0.06), c[2] * (0.95 + r2 * 0.06), c[3]];
  return r < grayShare ? mix(col, gray, 0.3 + 0.3 * r2) : col;
};
// 壁の区間 p → q（下 bp・bq、上 tp・tq は標高）。れんがの段は標高、並びは辺の向きの位置で数える（同じ辺のとなりの区間とつながる）
function glazedWall(m, p, q, bp, bq, tp, tq, n, c, gray) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (L < 1e-3) return;
  const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  // Flat glazed brick walls share one shaded plane between window reveals.
  // Curved shells still have their actual radial brick layout. Keep explicit
  // bricks in uncompressed meshes (including modelling tools and exports).
  if (m.packed && c[3]>.99) {
    m.quad([[p,bp],[q,bq],[q,tq],[p,tp]], n, withFinish(c,CERAMIC));
    return;
  }
  const s0 = p[0] * u[0] + p[1] * u[1];
  const seed = Math.round(Math.atan2(u[1], u[0]) * 10);
  const at = (s) => [p[0] + u[0] * s, p[1] + u[1] * s];
  const bot = (s) => bp + ((bq - bp) * s) / L;
  const top = (s) => tp + ((tq - tp) * s) / L;
  const k0 = Math.floor(Math.min(bp, bq) / GLAZED_COURSE);
  const k1 = Math.ceil(Math.max(tp, tq) / GLAZED_COURSE);
  for (let k = k0; k < k1; k++) {
    const z0 = k * GLAZED_COURSE, z1 = z0 + GLAZED_COURSE;
    const off = (k & 1) * 0.5;
    for (let b = Math.floor(s0 / GLAZED_BRICK + off); (b - off) * GLAZED_BRICK < s0 + L; b++) {
      const sa = Math.max(0, (b - off) * GLAZED_BRICK - s0);
      const sb = Math.min(L, (b + 1 - off) * GLAZED_BRICK - s0);
      if (sb - sa < 1e-4) continue;
      const za0 = Math.max(z0, bot(sa)), zb0 = Math.max(z0, bot(sb));
      const za1 = Math.min(z1, top(sa)), zb1 = Math.min(z1, top(sb));
      if (za1 - za0 < 1e-4 && zb1 - zb0 < 1e-4) continue;
      m.quad([[at(sa), za0], [at(sb), zb0], [at(sb), Math.max(zb0, zb1)], [at(sa), Math.max(za0, za1)]], n, glazedColor(c, gray, k, b, seed, 0.06));
    }
  }
}

// ねじれた面（建物の shells）：頂点 A から、ふち（shellGeom がなめらかな曲線の上に取り直した点）の各点へ引いた母線で張った円すいの面。
// れんがの段は A を中心にした弧（A からの距離で GLAZED_COURSE ごと）、段に沿って GLAZED_BRICK ごと（扇の角を通して数える＝母線の区間を
// またいでつながる）。法線は点ごとの円すいの面の向き（れんがの四角ごとの平らな向きにすると、面がでこぼこに見える）。
// 面は内のふち（その奥は花壇の土）で切る：母線ごとに内のふちと交わるところから先だけ。見える側は上と扇の内側。
// ふちには笠木（外へ SHELL_CAP、少し上。建物の屋根の高さに近いところは屋根が覆うので描かない）とふちの裏（下へ SHELL_BACK）
const SHELL_CAP = 0.22;
const SHELL_BACK = 0.8;
function addShell(m, s, g0, look, roofZ = Infinity, tiled = false) {
  const sg = shellGeom(s, g0);
  const A = [sg.A[0], sg.A[1], sg.zA];
  const R = sg.R.map((p, i) => [p[0], p[1], sg.Z[i]]);
  const n = R.length;
  if (n < 2) return;
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // 母線 j（ふちの点 j へ）：向き D・長さ L（3D）・平面の長さ Lp
  const D = [], L = [], Lp = [];
  for (const q of R) {
    const d = sub3(q, A);
    const l = Math.hypot(d[0], d[1], d[2]);
    L.push(l);
    Lp.push(Math.hypot(d[0], d[1]));
    D.push(l > 1e-9 ? [d[0] / l, d[1] / l, d[2] / l] : [0, 0, 1]);
  }
  // 扇の角の累積（母線 0 からの角）
  const cum = [0];
  for (let j = 0; j + 1 < n; j++) cum.push(cum[j] + Math.acos(Math.max(-1, Math.min(1, dot3(D[j], D[j + 1])))));
  // 見える側：頂点とふちの中ほどの 6m 上の点を向く
  const mid = R.reduce((a, q) => [a[0] + q[0] / n, a[1] + q[1] / n], [0, 0]);
  const C = [(A[0] + mid[0]) / 2, (A[1] + mid[1]) / 2, A[2] + 6];
  // 母線ごとの面の向き（前後の母線を含む面の法線。円すいでは母線に沿って同じ）
  const N = D.map((d, j) => {
    let nn = unit3(cross3(sub3(D[Math.min(n - 1, j + 1)], D[Math.max(0, j - 1)]), d));
    const pm = [A[0] + d[0] * L[j] * 0.5, A[1] + d[1] * L[j] * 0.5, A[2] + d[2] * L[j] * 0.5];
    if (dot3(nn, sub3(C, pm)) < 0) nn = [-nn[0], -nn[1], -nn[2]];
    return nn;
  });
  // 母線ごとの内のふちまでの長さ（3D）。頂点で band に入っている向き（内のふちの始まりの向きより、ふちの始まりの側）の母線は頂点まで
  // 見える（0）。花壇の側の向きの母線は、内のふちといちばん遠くで交わるところから先だけ。交わらなければ全部が花壇の上（描かない）。
  // （点が band の中かを点で調べると、頂点のそばの短い母線はふちの線に重なって外と判定され、面に穴があいた）
  const cr2 = (a, b) => a[0] * b[1] - a[1] * b[0];
  const d0 = sg.inner.length ? [sg.inner[0][0] - A[0], sg.inner[0][1] - A[1]] : null;
  const firstRim = R.find((q) => Math.hypot(q[0] - A[0], q[1] - A[1]) > 1e-3);
  const rimSide = d0 && firstRim ? Math.sign(cr2(d0, [firstRim[0] - A[0], firstRim[1] - A[1]])) : 0;
  const IN = R.map((q, j) => {
    if (!d0 || Lp[j] < 1e-6) return 0;
    const u = [(q[0] - A[0]) / Lp[j], (q[1] - A[1]) / Lp[j]];
    if (Math.sign(cr2(d0, u)) === rimSide || Math.abs(cr2(d0, u)) < 1e-9) return 0;
    let far = -1;
    for (let i = 0; i + 1 < sg.inner.length; i++) {
      const a = sg.inner[i], b = sg.inner[i + 1];
      const e = [b[0] - a[0], b[1] - a[1]];
      const den = cr2(u, e);
      if (Math.abs(den) < 1e-12) continue;
      const w = [a[0] - A[0], a[1] - A[1]];
      const sv = cr2(w, e) / den;
      const t = cr2(w, u) / den;
      if (t >= 0 && t <= 1 && sv > 1e-6 && sv < Lp[j] - 1e-6) far = Math.max(far, sv);
    }
    return far < 0 ? L[j] : (far / Lp[j]) * L[j];
  });
  // 区間 j の中の位置 t の母線：向き・長さ・内のふち・法線
  const genAt = (j, t) => ({ d: unit3(lerp3(D[j], D[j + 1], t)), l: L[j] + (L[j + 1] - L[j]) * t, i: IN[j] + (IN[j + 1] - IN[j]) * t, n: unit3(lerp3(N[j], N[j + 1], t)) });
  const P = (r, d) => [A[0] + d[0] * r, A[1] + d[1] * r, A[2] + d[2] * r];
  const vtx = (q, nn, c) => m.vert([q[0], q[1]], q[2], nn, c);
  const seed = Math.round(A[0] * 3.1 + A[1] * 1.7);
  if (tiled) ceramicFan(m,{P,D,L,N,IN,cum});
  else for (let j = 0; j + 1 < n; j++) {
    const span = cum[j + 1] - cum[j];
    if (span < 1e-7) continue;
    const kMin = Math.floor(Math.min(IN[j], IN[j + 1]) / GLAZED_COURSE);
    const Lmax = Math.max(L[j], L[j + 1]);
    for (let k = kMin; k * GLAZED_COURSE < Lmax; k++) {
      const r0 = k * GLAZED_COURSE, r1 = r0 + GLAZED_COURSE, rm = (r0 + r1) / 2;
      const off = (k & 1) * 0.5;
      for (let b = Math.floor((cum[j] * rm) / GLAZED_BRICK + off); ((b - off) * GLAZED_BRICK) / rm < cum[j + 1]; b++) {
        const pa = Math.max(cum[j], ((b - off) * GLAZED_BRICK) / rm) - cum[j];
        const pb = Math.min(cum[j + 1], ((b + 1 - off) * GLAZED_BRICK) / rm) - cum[j];
        if (pb - pa < 1e-8) continue;
        const ga = genAt(j, pa / span), gb = genAt(j, pb / span);
        let a0 = Math.max(r0, ga.i), a1 = Math.min(r1, ga.l), c0 = Math.max(r0, gb.i), c1 = Math.min(r1, gb.l);
        if (a1 <= a0 && c1 <= c0) continue;
        if (a1 < a0) a1 = a0 = Math.min(Math.max(r0, ga.i), ga.l);
        if (c1 < c0) c1 = c0 = Math.min(Math.max(r0, gb.i), gb.l);
        const col = glazedColor(look.glazed, look.glazedGray, k, b, seed, 0.12);
        const q = [P(a0, ga.d), P(c0, gb.d), P(c1, gb.d), P(a1, ga.d)];
        const nn = [ga.n, gb.n, gb.n, ga.n];
        [0, 1, 2, 0, 2, 3].forEach((i) => vtx(q[i], nn[i], col));
      }
    }
  }
  // ふちの笠木と裏：点ごとの外向き（ふちの両どなりの辺の法線の平均。扇の中ほどから離れる側）でつなぐ
  const capCol = [look.glazed[0] * 0.92, look.glazed[1] * 0.92, look.glazed[2] * 0.92, look.glazed[3]];
  const O = R.map((q, j) => {
    const a = R[Math.max(0, j - 1)], b = R[Math.min(n - 1, j + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let o = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    if (o[0] * (q[0] - mid[0]) + o[1] * (q[1] - mid[1]) < 0) o = [-o[0], -o[1]];
    return o;
  });
  for (let j = 0; j + 1 < n; j++) {
    const a = R[j], b = R[j + 1];
    if (Math.max(a[2], b[2]) + 0.03 > roofZ - 0.01) continue;
    const ao = [a[0] + O[j][0] * SHELL_CAP, a[1] + O[j][1] * SHELL_CAP];
    const bo = [b[0] + O[j + 1][0] * SHELL_CAP, b[1] + O[j + 1][1] * SHELL_CAP];
    const on = unit3([O[j][0] + O[j + 1][0], O[j][1] + O[j + 1][1], 0]);
    m.quad([[[a[0], a[1]], a[2] + 0.03], [[b[0], b[1]], b[2] + 0.03], [bo, b[2] + 0.03], [ao, a[2] + 0.03]], [0, 0, 1], capCol);
    m.quad([[ao, a[2] + 0.03], [bo, b[2] + 0.03], [bo, b[2] - SHELL_BACK], [ao, a[2] - SHELL_BACK]], on, capCol);
  }
}

// 格子のスクリーン（建物の trellis）：壁の前の鋼の格子。縦の柱を pitch m おき、rows の高さに横の材。planters の高さに
// つる草のプランター（灰色の箱と上の低い緑）を掛け、プランターから上の段へつるがのぼる（区画ごとに 2 本、高さは決まった乱数 × vines）
const TRELLIS_BAR = 0.16;
function addTrellis(m, tr, q, n, g0, look) {
  const L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
  if (L < 0.3) return;
  const u = [(q[1][0] - q[0][0]) / L, (q[1][1] - q[0][1]) / L];
  const at = (s, d) => [q[0][0] + u[0] * s + n[0] * d, q[0][1] + u[1] * s + n[1] * d];
  const d = tr.depth;
  const K = Math.max(1, Math.round(L / tr.pitch));
  const posts = Array.from({ length: K + 1 }, (_, k) => (L * k) / K);
  for (const s of posts) addBeam(m, [at(s, d), g0 + tr.bottom], [at(s, d), g0 + tr.top], TRELLIS_BAR, look.trellis);
  const rows = [...new Set([tr.bottom, ...tr.rows, tr.top])].filter((r) => r >= tr.bottom && r <= tr.top).sort((a, b) => a - b);
  for (const r of rows) addBeam(m, [at(0, d), g0 + r], [at(L, d), g0 + r], TRELLIS_BAR * 0.75, look.trellis);
  const pl = (tr.planters || []).filter((r) => r >= tr.bottom && r < tr.top).sort((a, b) => a - b);
  const vines = tr.vines ?? 0.6;
  const nn = [n[0], n[1], 0];
  pl.forEach((r, k) => {
    const z = g0 + r;
    m.prism([at(0, d - 0.3), at(L, d - 0.3)], [at(0, d + 0.32), at(L, d + 0.32)], [z - 0.4, z - 0.4], [z + 0.08, z + 0.08], { top: look.planter, side: look.planter, bottom: look.planter }, { bottom: true });
    m.prism([at(0.05, d - 0.22), at(L - 0.05, d - 0.22)], [at(0.05, d + 0.24), at(L - 0.05, d + 0.24)], [z + 0.08, z + 0.08], [z + 0.3, z + 0.3], { top: look.vine[0], side: look.vine[1] });
    const span = (k + 1 < pl.length ? pl[k + 1] : tr.top) - r - 0.3;
    if (span <= 0 || vines <= 0) return;
    for (let i = 0; i < K; i++) {
      for (let j = 0; j < 2; j++) {
        const s0 = posts[i] + (posts[i + 1] - posts[i]) * (0.1 + 0.8 * leafHash(i * 3.1 + j, r, q[0][0] * 0.37 + q[0][1] * 0.11));
        const w = 0.12 + 0.22 * leafHash(j * 5.7 + i, r * 1.3, q[0][1] * 0.29);
        const h = span * vines * (0.35 + 0.65 * leafHash(i + j * 1.7, r * 2.1, 3.3));
        const col = look.vine[Math.min(2, Math.floor(leafHash(i * 1.9 + j, r, 7.7) * 3))];
        const a = Math.max(0, s0 - w / 2), b = Math.min(L, s0 + w / 2);
        m.quad([[at(a, d + 0.03), z + 0.3], [at(b, d + 0.03), z + 0.3], [at(b, d + 0.03), z + 0.3 + h], [at(a, d + 0.03), z + 0.3 + h]], nn, col);
      }
    }
  });
}

// Outdoor stair slabs have daylight below the sloping soffit. Treads, stringers and rails share the walking profile.
function addBridgeStairs(m, bridge, cols, tint, finishes) {
  if(bridge.f.southSteps)return northFlight(m,bridge);
  const { f, flight: g } = bridge;
  const { at, length, low, riser, tread, slope, under } = g;
  const steel = f.surface === "checkerplate", half = f.width / 2;
  const clear = half - g.cheek;
  const color = key => tint(rgba(cols[key]));
  const stone = steel ? mix(color("charcoal"), color("frameSteel"), .12) : mix(color("charcoal"), color("graniteDark"), .53);
  const front = mix(stone, color("graniteDark"), steel ? .08 : .18);
  const edge = steel ? stone : mix(color("stone"), color("concrete"), .50);
  const nose = mix(stone, color("stone"), steel ? .24 : .85);
  const lead = at(0, 0), end = at(length, 0);
  const normal = [(lead[0]-end[0])/length, (lead[1]-end[1])/length, 0];
  const finish = "paving/roughStone";
  if (!steel && !finishes.has(finish)) finishes.set(finish, []);
  const rectangle = (s0, s1, left, right, z, c, n = [0,0,1]) => m.quad([
    [at(s0,left),z], [at(s0,right),z], [at(s1,right),z], [at(s1,left),z],
  ], n, c);
  const riserFace = (s, left, right, bottom, top, c) => m.quad([
    [at(s,left),bottom], [at(s,right),bottom], [at(s,right),top], [at(s,left),top],
  ], null, c);

  for (let i = 0; i < f.steps; i++) {
    const s = i*tread, z = low + (i+1)*riser;
    const top = i < f.steps-1;
    if (steel) {
      if (top) {
        const back = s+tread-.012;
        rectangle(s, back, clear, -clear, z, stone);
        rectangle(s, back, clear, -clear, z-.025, stone, [0,0,-1]);
        riserFace(back, -clear, clear, z-.025, z, front);
      }
      riserFace(s, clear, -clear, z-g.fold, z, front);
    } else {
      // Use the same mineral-grain finish on individual stone faces, with its UVs
      // in metres so the grain wraps across each nose without stretching.
      const faces = finishes.get(finish), u = 2*clear/.48, v = s/.48, h = z/.48;
      const darken = (c, light) => [c[0]*light, c[1]*light, c[2]*light, c[3]];
      const exposure = .47 + .36*s/length;
      faces.push({ face: [[at(s,clear),z-riser],[at(s,-clear),z-riser],[at(s,-clear),z],[at(s,clear),z]],
        normal, uvCorners: [[0,h-riser/.48],[u,h-riser/.48],[u,h],[0,h]], highlight: darken(front, exposure) });
      if (top) faces.push({ face: [[at(s,clear),z],[at(s,-clear),z],[at(s+tread,-clear),z],[at(s+tread,clear),z]],
        normal: [0,0,1], uvCorners: [[0,v],[u,v],[u,v+tread/.48],[0,v+tread/.48]], highlight: darken(stone, exposure+.14) });
    }
    const count = steel ? 1 : Math.max(1, Math.round(2*clear/.30));
    for (let j = 0; j < count; j++) {
      const right = -clear + 2*clear*j/count + .002, left = -clear + 2*clear*(j+1)/count - .002;
      const lip = steel ? .008 : .017;
      rectangle(s-lip, s+Math.min(.05, tread/3), left, right, z+.004, nose);
      riserFace(s-lip, left, right, z-(steel ? .012 : .025), z+.004, nose);
    }
  }
  if (!steel) {
    const diagonal = Math.hypot(length, g.rise);
    const undersideNormal = [-normal[0]*g.rise/diagonal, -normal[1]*g.rise/diagonal, -length/diagonal];
    m.quad([[at(0,-clear),under(0)], [at(0,clear),under(0)], [at(length,clear),under(length)], [at(length,-clear),under(length)]], undersideNormal, edge);
    riserFace(0, clear, -clear, under(0), low, edge);
  }
  const start = steel ? 0 : Math.min(.47, length/4);
  const curb = steel ? .085 : .20;
  for (const side of [-1, 1]) {
    const stations = start ? [0, start, length] : [0, length];
    const a = side*half, b = side*clear, vs = (v) => stations.map(s => at(s,v));
    const crest = s => slope(Math.max(start,s)) + curb;
    m.prism(vs(Math.max(a,b)), vs(Math.min(a,b)), stations.map(under), stations.map(crest),
      { top: edge, side: edge, bottom: edge }, { bottom: true });
    if (!f.railing) continue;
    const v = (a+b)/2, rail = steel ? mix(stone, color("railing"), .26) : mix(color("railing"), color("frameSteel"), .38);
    const spacing = f.bars ? .122 : 1.05;
    const bars = Math.max(1, Math.round((length-start)/spacing));
    for (let i = 0; i <= bars; i++) {
      const s = start + (length-start)*i/bars, p = at(s,v);
      addBeam(m, [p,crest(s)], [p,slope(s)+1.03], f.bars ? .027 : .042, rail);
    }
    addBeam(m, [at(start,v),slope(start)+1.03], [at(length,v),slope(length)+1.03], .055, rail);
    if (!f.bars) addBeam(m, [at(start,v),slope(start)+.56], [at(length,v),slope(length)+.56], .032, rail);
  }
}

function addPicketRail(m, path, heights, rail, curb, flatBars) {
  if(flatBars){
    // IMG_1375 85.433, 96.167, 102.000. Blade pickets, with a thin
    // tie near the bottom and daylight below it, even at the turn.
    for(const [h,w,d] of [[.096,.014,.016],[1.16,.036,.017]])
      m.prism(...band(path,w,-w),heights.map(z=>z+h),heights.map(z=>z+h+d),{top:rail,side:rail},{bottom:true});
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      if(len<.01)continue;
      const n=Math.max(1,Math.round(len/.099)),u=dx/len,v=dy/len;
      for(let j=0;j<n+(i===path.length-1?1:0);j++){
        const t=j/n,h=heights[i-1]*(1-t)+heights[i]*t;
        const post=j%10===0 || j===n,w=post?.012:.005,z=h+(post?0:.092);
        const p=(x,y)=>[a[0]+t*dx+x*u-y*v,a[1]+t*dy+x*v+y*u];
        m.prism([p(-w,.029),p(w,.029)],[p(-w,-.029),p(w,-.029)],[z,z],[h+1.161,h+1.161],{top:rail,side:rail});
      }
    }
    return;
  }
  m.prism(...band(path, .052, -.052), heights, heights.map(z => z + .112), { top: curb, side: curb });
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i+1], dz = heights[i+1] - heights[i];
    const length = Math.hypot(b[0]-a[0], b[1]-a[1]);
    const at = (t,h) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, heights[i]+dz*t+h];
    for (const [h,r] of [[.18,.015],[1.04,.030]]) addLimb(m, at(0,h), at(1,h), r, r, rail, 8);
    const bays = Math.max(1, Math.round(length / 1.72));
    for (let j = 0; j < bays; j++) {
      addLimb(m, at(j/bays,.10), at(j/bays,1.05), .028, .028, rail, 8);
      const gaps = Math.max(1, Math.round(length / bays / .135));
      for (let k = 1; k < gaps; k++) {
        const t = (j+k/gaps)/bays;
        addLimb(m, at(t,.18), at(t,1.03), .008, .008, rail, 5);
      }
    }
    if (i === path.length-2) addLimb(m, at(1,.10), at(1,1.05), .028, .028, rail, 8);
  }
}

function addBridge(m, f, groundAt, pal, cols, tint, finishes, night=0) {
  const bridge = prepareBridge(f, groundAt);
  if (!bridge) return;
  if (bridge.flight) return addBridgeStairs(m, bridge, cols, tint, finishes);
  const { xy, cum, elev } = bridge;
  const { pts, s } = densify(xy, 2);
  const deck = s.map((v) => lerpAlong(cum, elev, v));
  const hw = f.width / 2;
  // 木の床（deck）は路面の「木の床」と同じ色（まわりの地面に貼った木の床と続く）
  const plate = f.surface === "checkerplate";
  const surface = tint(rgba(plate ? cols.rust : f.surface === "rail" ? pal.rail : f.surface === "street" ? pal.street : f.surface === "deck" ? cols.bridgeDeck : f.surface === "redtile" ? cols.bridgeTile : pal.walk));
  const side = tint(rgba(plate ? cols.graniteDark : cols.deckSide));
  let topFace;
  if (f.paving) {
    const finish = "paving/" + f.paving, uv = pavingUV(f.paving, f.pavingBearing ?? 90);
    if (!finishes.has(finish)) finishes.set(finish, []);
    const highlight = f.paving === "roseFlags" ? mix(tint(rgba(cols.rose)), tint(rgba(cols.graniteDark)), .14) : tint(rgba(cols.concrete));
    topFace = face => {
      finishes.get(finish).push({ face, uvCorners: face.map(([p]) => uv(toLngLat(p))), highlight });
      return true;
    };
  }
  m.prism(offsetLine(pts, hw), offsetLine(pts, -hw), deck.map((v) => v - f.thickness), deck, { top: surface, side, bottom: side }, { bottom: true, topFace });
  if(f.frontDeck)return frontDeck(m,bridge,tint,addTube);
  if (f.nomiRail) {
    const light=([r,g,b,a])=>tint([r*(1-.64*night),g*(1-.64*night),b*(1-.6*night),a]);
    return nomiBridge(m,f,bridge,light,addTube,q=>addSign(m,q,groundAt,cols,light,finishes,[0,0,0,0],false));
  }
  if (plate) {
    const rib = mix(surface,tint(rgba(cols.steelHi)),.26);
    for (let j=1;j<xy.length;j++) {
      const a=xy[j-1], b=xy[j], L=cum[j]-cum[j-1];
      if (L<.02) continue;
      const ux=(b[0]-a[0])/L, uy=(b[1]-a[1])/L;
      const P=(s,d,lift=0) => [[a[0]+ux*s-uy*d,a[1]+uy*s+ux*d],elev[j-1]+(elev[j]-elev[j-1])*s/L+lift];
      for (let row=0;row*.095+.065<L;row++) for(let k=0;k*.094+.08<f.width;k++) {
        const s=row*.095+.043, d=k*.094-hw+.048, hand=(row+k)%2 ? 1 : -1;
        m.quad([P(s-.030,d-hand*.018,.002),P(s-.009,d+hand*.009,.006),
          P(s+.030,d+hand*.018,.002),P(s+.009,d-hand*.009,.006)],null,rib);
      }
      const mid=L/2;
      for(const d of [-hw+.07,hw-.07]) {
        const [p,h]=P(mid,d,-f.thickness), g=groundAt(toLngLat(p));
        if (Number.isFinite(g) && h>g+.12) addBeam(m,[p,g],[p,h],.055,side);
      }
    }
  }
  if(f.westCrossing==="clay")upperBridge(m,bridge,f);
  else if (f.railing && f.handrail === "pickets") {
    const rail = tint(rgba(cols.steelHi)), curb = tint(rgba(cols.concrete));
    for (const sign of [-1, 1]) addPicketRail(m, offsetLine(xy, sign*(hw-.052)), elev, rail, curb, f.flatBars);
  } else if (f.railing && f.handrail === "round") {
    const steel = tint(rgba(cols.railing));
    for (const side of [-1, 1]) {
      const edge = offsetLine(pts, side*(hw-.055));
      for (let j=0;j<edge.length;j++) {
        const p=edge[j], z=deck[j];
        addLimb(m,[...p,z],[...p,z+.89],.022,.022,steel,8);
        if (j) for (const h of [.59,.89]) addLimb(m,[...edge[j-1],deck[j-1]+h],[...p,z+h],.024,.024,steel,8);
      }
    }
  } else if (f.railing && f.bars) {
    // 縦の格子の手すり（亜鉛めっきの鋼の柵。2026-11-16、サークル棟2 から西5号館へのスロープ）：柵（addFence）を床のふちの線に、床の高さから立てる
    const rc = tint(rgba(cols.railing));
    [1, -1].forEach((sg) => {
      const line = offsetLine(pts, sg * (hw - 0.04));
      const deckAt = (ll) => {
        const [x, y] = toXY(ll);
        let k = 0;
        for (let i = 1; i < line.length; i++) if (Math.hypot(line[i][0] - x, line[i][1] - y) < Math.hypot(line[k][0] - x, line[k][1] - y)) k = i;
        return deck[k];
      };
      addFence(m, { coords: line.map(toLngLat), height: 1.1, thickness: 0.05 }, deckAt, rc);
    });
  } else if (f.railing) {
    const rc = tint(rgba(cols.railing));
    const up = deck.map((v) => v + 1.1);
    [1, -1].forEach((sg) => m.prism(...band(pts, sg * hw, sg * (hw - 0.12)), deck, up, { top: rc, side: rc }));
  }
  if (f.piers) {
    // 柱：途中の頂点と、長い区間（20m 超）の中ほど
    const spots = [];
    for (let i = 1; i < xy.length - 1; i++) if(!f.profile?.supports || f.profile.supports.includes(i)) spots.push(cum[i]);
    for (let i = 0; i < xy.length - 1; i++) if (cum[i + 1] - cum[i] > 20) spots.push((cum[i] + cum[i + 1]) / 2);
    const pc = tint(rgba(cols.pier));
    const pw = Math.min(0.8, f.width / 3);
    spots.forEach((sv) => {
      const k = s.findIndex((v) => v >= sv - 1e-6);
      const i = Math.max(1, k);
      const a = pts[i - 1];
      const b = pts[i];
      const t = (sv - s[i - 1]) / (s[i] - s[i - 1] || 1);
      const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const dir = [(b[0] - a[0]) / dl, (b[1] - a[1]) / dl];
      const line = [[p[0] - (dir[0] * pw) / 2, p[1] - (dir[1] * pw) / 2], [p[0] + (dir[0] * pw) / 2, p[1] + (dir[1] * pw) / 2]];
      const g = groundAt(toLngLat(p));
      const under = lerpAlong(cum, elev, sv) - f.thickness;
      if (!Number.isFinite(g) || under - g < 0.8) return;
      m.prism(offsetLine(line, pw / 2), offsetLine(line, -pw / 2), [g - 0.5, g - 0.5], [under, under], { top: pc, side: pc });
    });
  }
}

// 帯の片側（sg = 1 左、-1 右）の外の地面：壁の外の面から 0.4m 先（pts は中心線を細かくした点、c・hb はその点ごとの中心のずれと土台の半幅）
const outerGround = (groundAt, pts, c, hb, sg) => offsetLine(pts, hb.map((h, i) => c[i] + sg * (h + 0.4))).map((p) => groundAt(toLngLat(p)));

// 坂・階段の両わきの斜面が 0（垂直）のとき：坂の面とまわりの地面の段差に壁を立てる（両わきと両端）。
// 壁は帯のふちから外へ sl.wt（土台の横幅から決まる厚さ）。上は高いほう（坂の面か外の地面）より少し上
function addSlopeWalls(m, sl, groundAt, c) {
  if (sl.f.apronWall) c = [.492,.484,.453,1];
  if(sl.f.sevenLining)c=[.614,.606,.592,SEVEN_CAST];
  const { pts, s } = densify(sl.xy, 1);
  const { hw, hb, c: cs } = halfWidths(sl, s);
  const inner = s.map((v) => lerpAlong(sl.prof.s, sl.prof.e, v));
  const low = s.map((v, i) => Math.min(inner[i], lerpAlong(sl.under.s, sl.under.e, v))); // 階段は段の下の地面が一段ぶん低いところがある
  [1, -1].forEach((sg) => {
    const out = outerGround(groundAt, pts, cs, hb, sg);
    if (!finite(out)) return;
    // 壁の下の地面（帯のふちと壁のまん中）まで下ろす：まわりより高い階段の下は元の地面のままで、平地のふちをまたぐとそこが低い
    const foot = [hw, hw.map((h, i) => (h + hb[i]) / 2)].map((d) => offsetLine(pts, d.map((v, i) => cs[i] + sg * v)).map((p) => groundAt(toLngLat(p))));
    const bot = low.map((v, i) => Math.min(v, out[i], ...foot.map((g) => (Number.isFinite(g[i]) ? g[i] : Infinity))) - 0.3);
    const top = inner.map((v, i) => Math.max(v, out[i]) + (sl.f.apronWall ? -.026 : .05));
    m.prism(...band(pts, hw.map((v, i) => cs[i] + sg * v), hb.map((v, i) => cs[i] + sg * v)), bot, top, { top: c, side: c });
  });
  // 両端：土台の端の線（左の壁の外〜右の壁の外）から外へ壁の厚さぶん。段差がほとんどなければ立てない
  const Ls = offsetLine(pts, hb.map((v, i) => cs[i] + v));
  const Rs = offsetLine(pts, hb.map((v, i) => cs[i] - v));
  [[0, 1], [pts.length - 1, pts.length - 2]].forEach(([i, j]) => {
    const dx = pts[i][0] - pts[j][0];
    const dy = pts[i][1] - pts[j][1];
    const l = Math.hypot(dx, dy) || 1;
    const u = [dx / l, dy / l]; // 外向き
    const outer = groundAt(toLngLat([pts[i][0] + u[0] * (sl.wt + 0.4), pts[i][1] + u[1] * (sl.wt + 0.4)]));
    if (!Number.isFinite(outer) || Math.abs(inner[i] - outer) < 0.15) return;
    const line = [Ls[i], Rs[i]];
    const nx = -(line[1][1] - line[0][1]);
    const ny = line[1][0] - line[0][0];
    const d = nx * u[0] + ny * u[1] > 0 ? sl.wt : -sl.wt;
    // 端の線と壁の下の地面まで下ろす
    const foot = [Ls[i], pts[i], Rs[i], [pts[i][0] + u[0] * sl.wt * 0.5, pts[i][1] + u[1] * sl.wt * 0.5]].map((q) => groundAt(toLngLat(q))).filter(Number.isFinite);
    const bot = Math.min(inner[i], outer, ...foot) - 0.3;
    const top = Math.max(inner[i], outer) + 0.05;
    m.prism(...band(line, 0, d), [bot, bot], [top, top], { top: c, side: c });
  });
}

// 平らな多角形の柱（poly は平面の m、z0〜z1）：上の面と、まわりの面（外向き）
function solidPoly(m, poly, z0, z1, top, side, holes = []) {
  const rings = [poly, ...holes];
  if (top) m.polygon(rings, z1, [0, 0, 1], top);
  rings.forEach((ring, k) => {
    const ccw = (ringArea(ring) > 0) === (k === 0);
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 1e-6) return;
      const n = ccw ? [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0] : [-(b[1] - a[1]) / L, (b[0] - a[0]) / L, 0];
      m.quad([[a, z0], [b, z0], [b, z1], [a, z1]], n, side);
    });
  });
}

// 天井のある平地（lid＝terraceLid）：床（開いた口の外 0.05m まで。口の前の床と同じ色）、壁の辺の壁（ふちから外へ WALL_T、床の 0.3m 下から
// 天井まで。faces の面＝ガラスの扉など）、天井と、ふた（上はまわりの地面の 0.02m 上で、地面に貼った路面の色）。colors は buildMesh。
// 壁の外が地下の階（basements）なら薄い壁（WALL_IN）で、透明なガラスの面ならガラスの上から天井まで（ガラスは半透明で、glazed に
// その線を足す）。床の下が地下の階なら、床は厚さ 0.3m の板（下の面は下の階の天井）
// portal（{ mesh, dug }）：外が掘らない地下の階（basements のうち dug でない所）の透明なガラスの面を、その面の形で mesh に足す。
// 描くとき（campus3dLayer の punchPortals）、この面の向こうの地形の奥行きを消してから形を描く：地形は掘らない地下の階の上で
// 掘っていないので、平地のふちの地形の斜面がガラスのすぐ向こうに立ち、地上から見るとガラスの奥が灰色にふさがって見えた
// （附属図書館の入口の踊り場の自動ドア。2026-11-14、ユーザー「自動ドアの奥に何か…近づくと見えなくなる」）
function addCovered(m, tr, lid, c, look, colors, basements = [], glazed = null, portal = null) {
  const ring = tr.ring;
  const n = ring.length;
  const out = ringArea(ring) > 0 ? 1 : -1;
  const z0 = tr.elev;
  const z1 = lid.under;
  const fl = lid.floor;
  const fc0 = fl.reduce((s, p) => [s[0] + p[0] / fl.length, s[1] + p[1] / fl.length], [0, 0]);
  if (basements.length && inBasement(basements, fc0)) {
    solidPoly(m, fl, z0 - 0.3, z0 + 0.005, colors.floor(ring, lid), c);
    m.polygon([fl], z0 - 0.3, [0, 0, -1], colors.ceiling);
  } else m.polygon([fl], z0 + 0.005, [0, 0, 1], colors.floor(ring, lid));
  if (tr.f.tunnelLane) {
    if(tr.f.sevenLining)c=[.582,.571,.539,SEVEN_CAST];
    colors.paveTunnel(tr.f, fl, z0 + 0.012);
    for (const stripe of lineBars(tr.f.tunnelLane.map(toXY), 0.12)) {
      m.polygon([stripe], z0 + 0.021, [0, 0, 1], colors.centerLine);
    }
  }
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1e-6) return;
    const nn = [((b[1] - a[1]) / L) * out, (-(b[0] - a[0]) / L) * out]; // 外向き
    if (!lid.walls[i]) {
      // 道路橋の桁口。車道と天井の間の小口を閉じ、路面下の通り道をあける。
      if (tr.f.tunnelLane) {
        const left = lid.poly[i], right = lid.poly[(i + 1) % n];
        m.quad([[left,z1], [right,z1], [right,lid.top], [left,lid.top]], [...nn,0], c);
      }
      return;
    }
    const fc = tr.f.faces?.[i];
    const inB = basements.length > 0 && inBasement(basements, [(a[0] + b[0]) / 2 + nn[0] * 0.6, (a[1] + b[1]) / 2 + nn[1] * 0.6]);
    const see = inB && clearGlassFace(fc);
    const wt = fc?.returnDepth ?? (inB ? WALL_IN : WALL_T);
    const off = (p) => [p[0] + nn[0] * wt, p[1] + nn[1] * wt];
    const lo = see ? Math.min(z1, z0 + fc.glass) : z0 - 0.3;
    if (z1 - lo > 0.01) m.prism([a, b], [off(a), off(b)], [lo, lo], [z1, z1], { top: c, side: c, bottom: c }, { caps: false, bottom: see });
    if (fc && look) addFace(m, fc, { i, s0: 0, s1: L, L }, a, b, [z0, z0], [z1, z1], [-nn[0], -nn[1]], look, see);
    if (see && glazed) glazed.push([a, b]);
    if (see && portal && !(portal.dug.length && inBasement(portal.dug, [(a[0] + b[0]) / 2 + nn[0] * 0.6, (a[1] + b[1]) / 2 + nn[1] * 0.6]))) {
      portal.mesh.quad([[a, z0], [b, z0], [b, lo], [a, lo]], [-nn[0], -nn[1], 0], c);
    }
  });
  if(tr.f.libraryPorch)libraryPorch(m);
  m.polygon([lid.poly], z1, [0, 0, -1], colors.ceiling);
  m.polygon([lid.poly], lid.top - WALL_SINK, [0, 0, 1], colors.lid(lid.poly));
}

// 平地の壁の上の面（と天井のある平地のふた）は、高いほうの地面より WALL_SINK 下：地面がそのまま見えて、段差の補間で地面が下がる
// ところ（壁の帯の上）だけ壁の上の面が見える（地面より上に出すと、帯のふちが段になって線のように見える）
const WALL_SINK = 0.03;

// For an ordinary ledge, span the DEM interpolation at the perimeter.
// The promenade is different. Its ramp and the middle of the walk share one
// continuous board course. Draping half of it over the map blurs the screws,
// creates a diagonal colour seam and lets triangles of asphalt show through.
function deckRimBand(tr, clip) {
  const ring = tr.deck.ring;
  if (tr.f.id === "deck-ground") return [[ring]];
  const pad = Math.max(...tr.f.deckRim) + WALL_CAP + 0.65;
  const loop = [ring.at(-1), ...ring, ring[0], ring[1]];
  const strips = lineBars(loop, 2 * pad).slice(1, -1).map(r => [r]);
  return clip.intersection([ring], clip.union(...strips));
}

// Keep the main walk below the rain film and leaf litter, above the DEM.
// Recess other ledges slightly so that existing map paint remains visible.
function addDeckFloors(m, { terraces, slopes, planks, graded, features, clip, look, layPaving, onlyInside }) {
  const decks = new Set();
  if (!clip || (!planks.length && !graded.length)) return decks;
  const overlaps = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
  const nearPlanks = box => planks.some(p => overlaps(p.box, box));
  const bands = new Map();
  for (const tr of terraces) {
    if (!tr.deck || !nearPlanks(tr.deck.box)) continue;
    decks.add(tr);
    if (onlyInside) continue;
    if (!bands.has(tr.elev)) bands.set(tr.elev, []);
    bands.get(tr.elev).push(deckRimBand(tr, clip));
  }
  // An interior rebuild still needs the deck membership for edge
  // heights and glazing, but never uploads exterior paint or markings.
  if (onlyInside || (!decks.size && !graded.length)) return decks;
  const wells = features.filter(f => f.type === "wall" && f.style === "treeSeat").map(f =>
    [treeBedRing(f.coords.slice(0, -1).map(toXY), f.thickness)]);
  const marks = [];
  for (const f of features) {
    if(f.promenadeGuide){
      const deck=[...decks].find(tr=>tr.f.id==="deck-ground");
      if(deck)metalJunction(m,f.promenadeGuide,deck.elev+.006,{
        top:rgba("#f4f1e8"),side:rgba("#a09e94")});
    }
    const tactile = f.type === "marking" && (f.kind === "tactile" || f.kind === "tactileWarning");
    const laneLine = f.type === "marking" && (f.kind === "orange" || f.kind === "yellow" || f.finish === "faded" || f.finish === "block");
    if (!tactile && f.type !== "crosswalk" && !laneLine) continue;
    const path = f.coords.map(toXY);
    const xs = path.map(p => p[0]), ys = path.map(p => p[1]);
    const pad = f.type === "crosswalk" ? (f.width || 4) / 2 : Math.max(1, (f.width || 0) / 2);
    const box = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
    if (!(tactile && nearPlanks(box)) && !graded.some(g => overlaps(g.box, box))) continue;
    for (const [i, mark] of paintFeatures([f], look).paint.features.entries()) {
      const geom = mark.geometry;
      const polygons = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
      const relief=tactile && i>=path.length-1;
      const color=f.courtGuide?courtGuideColor(relief):rgba(mark.properties.color,.5);
      marks.push({ area: polygons.map(pg => pg.map(r => r.map(toXY))), box, color, relief, tactile });
    }
  }
  const markings = (area, top, box) => {
    for (const mark of marks) {
      if (!box && !mark.tactile) continue;
      if (box && !overlaps(box, mark.box)) continue;
      for (const pg of clip.intersection(area, mark.area)) {
        const offset = mark.tactile ? (mark.relief ? 0.007 : 0.003) : 0.016;
        m.polygon(pg, p => top(p) + offset, [0, 0, 1], mark.color);
      }
    }
  };
  for (const g of graded) {
    for (const piece of g.pieces) markings([[piece.ring]], piece.at, g.box);
  }
  const cutouts = [...wells, ...graded.map(g => [g.ring])];
  const cover = (footprint, heightAt, promenade) => {
    if (!footprint.length) return;
    const available = cutouts.length ? clip.difference(footprint, ...cutouts) : footprint;
    if (!available.length) return;
    const top = xy => heightAt(xy) + (promenade ? .006 : -.012);
    let remaining = available;
    for (const p of planks) {
      if (!remaining.length) break;
      const area = clip.intersection(remaining, [p.ring]);
      if (!area.length) continue;
      layPaving(p, area, top);
      remaining = clip.difference(remaining, [p.ring]);
    }
    const boards = remaining.length ? clip.difference(available, remaining) : available;
    markings(boards, top);
  };
  for (const [elev, parts] of bands) cover(clip.union(...parts), () => elev,
    [...decks].some(tr => tr.f.id === "deck-ground" && tr.elev === elev));
  const flatDecks = [...decks].map(tr => [tr.deck.ring]);
  for (const sl of slopes) {
    if (sl.f.type !== "slope" || sl.f.material !== "wood" || sl.xy.length !== 2 || sl.prof.s.length !== 2 || !nearPlanks(sl.box)) continue;
    const [left, right] = band(sl.xy, sl.cv.map((c, i) => c + sl.hwv[i]), sl.cv.map((c, i) => c - sl.hwv[i]));
    const ramp = clip.difference([[...left, ...right.reverse()]], ...flatDecks);
    const [a, b] = sl.xy;
    const dx = b[0] - a[0], dy = b[1] - a[1], length2 = dx * dx + dy * dy;
    if (length2 > 0) cover(ramp, ([x, y]) => sl.elev[0] + (sl.elev[1] - sl.elev[0]) * ((x - a[0]) * dx + (y - a[1]) * dy) / length2, sl.f.id?.startsWith("deck-ramp-"));
  }
  return decks;
}
// 平地のふちを垂直に切ったとき：ふちに沿って、平地とまわりの地面の段差に壁を立てる。
// 坂道・階段がふちを横切るところと、となりの平地のほうが高いところ（そちらが壁を立てる）はあける。
// 壁を立てない階段（walls: false）は、横切るところだけあけ、両わきのふちに沿うところは残す（平地の壁がその両わきの壁になる。
// 判定は campus3dFeatures.js の edgeOpen：焼き込みでも同じところのふちの外を掘らない）。
// ふちの外が建物で、その建物の壁が平地の高さより下まであれば、建物の壁が平地の壁（buildings：{ ring, bot }）。
// 天井のある平地（lids：平地 → terraceLid）は addCovered で描き、そのふちに面した低い平地の壁は、天井から上（まぐさ）だけ
// 輪を囲む箱（輪の配列ごとに 1 回だけ数える）。箱の外の点は輪の外（pointInRing と同じ答え）なので、先に箱でふるう（2026-11-24：
// 段差の壁の 1 m おきの点ごとに全部の建物・平地の輪を調べていて、形を作る時間の 1 割ほどがこれだった）
const RING_BOX = new WeakMap();
const ringBoxOf = (r) => {
  let b = RING_BOX.get(r);
  if (!b) {
    b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const p of r) { if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; }
    RING_BOX.set(r, b);
  }
  return b;
};
const inRingBoxed = (q, r) => { const b = ringBoxOf(r); return q[0] >= b[0] && q[0] <= b[2] && q[1] >= b[1] && q[1] <= b[3] && pointInRing(q[0], q[1], r); };
function addTerraceWalls(m, tr, { groundAt, surveyGround, terraces, paths, buildings = [], lids = null, covered = null, topColor = null, boardCap, deckTop = false, basements = [], basementsCov = null, glazed = null, cull = null, portal = null }, c, look = null) {
  const lid = lids?.get(tr);
  if (lid) {
    // 天井のある平地（地下の口）の壁は、外が掘らない地下の階（digMode "cut"）でも地下の階の中として薄い壁・半透明のガラスに（附属図書館の
    // 入口の踊り場の扉の面が、外向きの暗いガラスと土の帯になっていた。2026-11-13）
    addCovered(m, tr, lid, c, look, covered, basementsCov || basements, glazed, portal && basementsCov ? { mesh: portal, dug: basements } : null);
    return;
  }
  const { pts } = densify([...tr.ring, tr.ring[0]], 1);
  const out = ringArea(tr.ring) > 0 ? -1 : 1; // 左回りなら中は進む向きの左なので、外は右
  // 外の地面を測る点：ふちから外へ WALL_T + 0.4。角では両どなりの辺の向きそれぞれで（留め継ぎの点は角から遠く、上端がとがる）
  const last0 = pts.length - 1;
  const nrm = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(-(b[1] - a[1]) / l) * out, ((b[0] - a[0]) / l) * out]; };
  const outers = pts.map((p, i) => {
    const prev = i > 0 ? pts[i - 1] : pts[last0 - 1];
    const next = i < last0 ? pts[i + 1] : pts[1];
    const ns = [nrm(prev, p), nrm(p, next)];
    const same = Math.abs(ns[0][0] - ns[1][0]) + Math.abs(ns[0][1] - ns[1][1]) < 1e-6;
    return (same ? ns.slice(0, 1) : ns).map((n) => [p[0] + n[0] * (WALL_T + 0.4), p[1] + n[1] * (WALL_T + 0.4)]);
  });
  // Work on neighbouring paths and building outlines only. The margin
  // includes both outer samples, changes in half-width and centre offset.
  const extent=ringBoxOf(tr.ring);
  const nearby=(ring,pad)=>{
    const b=ringBoxOf(ring);
    return extent[0]-pad<=b[2] && extent[2]+pad>=b[0] && extent[1]-pad<=b[3] && extent[3]+pad>=b[1];
  };
  buildings=buildings.filter(bd=>bd.bot<=tr.elev+.05 && nearby(bd.ring,1+WALL_T));
  terraces=terraces.filter(t=>t!==tr && !(t.side>0) && t.elev>tr.elev+.05 && nearby(t.ring,1+WALL_T));
  const gaps = paths.filter(sl=>!isOpenStairs(sl.f) && nearby(sl.xy,WALL_T+1+Math.max(...sl.hbv)+
    (Array.isArray(sl.cv)?Math.max(...sl.cv.map(Math.abs)):Math.abs(sl.cv||0)))).map((sl) => ({ sl, hv: sl.hbv.map((h) => h + (sl.side > 0 ? WALL_T : 0)) }));
  const opens = paths.filter((sl) => isOpenStairs(sl.f)).map((sl) => stairsOpening(sl.f));
  // ふちの向き（点の前と後ろの辺。ring は閉じてあるので、最初と最後は同じ点）
  const dirOf = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const last = pts.length - 1;
  const lintel = pts.map(() => null); // 天井のある平地の口の上の点：その平地のふた（terraceLid）
  // ほかの平地の天井のある部屋の開いた口（壁でない辺）。口の線の上の点は、口の中ならまぐさ、口の両端はふつうの壁（外の地面を測る点が
  // 部屋のふちちょうどになって、部屋の中か外かが数 mm でゆれないように、ここで決める）
  const mouths = [];
  if (lids) for (const [t, L] of lids) if (t !== tr) t.ring.forEach((a, k) => { if (!L.walls[k]) mouths.push({ a, b: t.ring[(k + 1) % t.ring.length], L }); });
  const onMouth = (p) => {
    for (const mo of mouths) {
      const dx = mo.b[0] - mo.a[0];
      const dy = mo.b[1] - mo.a[1];
      const len = Math.hypot(dx, dy);
      const t = ((p[0] - mo.a[0]) * dx + (p[1] - mo.a[1]) * dy) / len;
      if (Math.abs((p[0] - mo.a[0]) * dy - (p[1] - mo.a[1]) * dx) / len < 0.05 && t > -0.005 && t < len + 0.005) return { L: mo.L, inside: t > 0.005 && t < len - 0.005 };
    }
    return null;
  };
  // 区間 j（ふちを細かくした点 j → j+1）は辺 segs[j].i の、辺の始まりから s0〜s1 m（densify と同じく、辺 i を ceil(長さ) 等分）
  const segs = [];
  tr.ring.forEach((a, i) => {
    const b = tr.ring[(i + 1) % tr.ring.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.ceil(L / 1));
    for (let s = 0; s < n; s++) segs.push({ i, s0: (L * s) / n, s1: (L * (s + 1)) / n, L });
  });
  const ground = pts.map((p, i) => {
    // The east side of the library has a narrow sloping gravel slot.
    // A full terrain cap would cross both the outside of the glass
    // and the strip of basalt built with the reading court.
    if(tr.f.libraryMargin && (segs[i]?.i===8 || segs[i]?.i===9))return null;
    if (surveyGround && !boardCap && !deckTop) {
      const [nx, ny] = nrm(i ? pts[i - 1] : pts[last - 1], i < last ? pts[i + 1] : pts[1]);
      if (surveyGround.crossesRim(p[0], p[1], nx, ny)) return null;
    }
    const qs = outers[i];
    const mo = onMouth(p);
    if (mo?.inside) {
      lintel[i] = mo.L;
      return null;
    }
    // Use the same 1 cm tolerance as the walking strip and edgeOpen. At
    // the backstop the surveyed bottom step and rim differ by 0–8 mm.
    if (gaps.some(({ sl, hv }) => stripDistance(sl.xy, sl.cum, hv, p, sl.cv).D <= (sl.f.type === "stairs" ? .01 : 0))) return null;
    if (opens.length) {
      // 角の点は、どちらかの辺が階段のふちに沿っていれば残す（壁が角まで届く）
      const dirs = [dirOf(i > 0 ? pts[i - 1] : pts[last - 1], p), dirOf(p, i < last ? pts[i + 1] : pts[1])];
      if (dirs.every((dir) => edgeOpen(opens, p, dir))) return null;
    }
    if (buildings.some((bd) => qs.every((q) => inRingBoxed(q, bd.ring)))) return null;
    // となりの平地のほうが高ければ、そちらが壁を立てる（ふちを斜めにした平地 side > 0 は壁を立てないので、こちらで）。
    // そちらが天井のある平地なら、こちらは天井から上の壁（まぐさ）だけ
    if (!mo && terraces.some((t) => qs.some((q) => inRingBoxed(q, t.ring)))) return null;
    // 天井のある平地のふたの下（掘った帯）は、ふたの上の地面の高さ（口の両わきの壁が、掘った帯で低くならないように）
    let g = Math.max(...qs.map((q) => groundAt(toLngLat(q))));
    if (lids) for (const [t, L] of lids) if (t !== tr && qs.some((q) => inRingBoxed(q, L.poly))) g = Math.max(g, L.top);
    return Number.isFinite(g) && Math.abs(tr.elev - g) >= 0.15 ? g : null;
  });
  // 壁の上の面の色（点ごと）：段差の高い側の、壁の帯の外の路面の色（topColor。なければ壁の色）
  const topOf = (i, g) => {
    if (!topColor || g == null) return c;
    const prev = i > 0 ? pts[i - 1] : pts[last0 - 1];
    const next = i < last0 ? pts[i + 1] : pts[1];
    const no = nrm(prev, next);
    const d = g > tr.elev ? WALL_T + WALL_CAP + 0.4 : -(WALL_CAP + 0.4);
    return topColor(tr.f, [pts[i][0] + no[0] * d, pts[i][1] + no[1] * d]) || c;
  };
  const tops = pts.map((_, i) => topOf(i, ground[i]));
  const sameCol = (a, b) => a === b || (a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]);
  // 掘り下げの壁で、外（帯の側）が地下の階（basements）の区間：土の帯でなく薄い壁（WALL_IN）。透明なガラスの面なら see（ガラスの上の端
  // top から上だけの梁。ガラスは半透明で、向こうの建物の中が見える）。ほかの区間は null
  // 外が掘らない地下の階（digMode "cut"：地面はそのまま、歩いて見るときは中へ入る）で透明なガラスの面の区間は cut：ガラスの上から上は梁、
  // ガラスのところの土の帯は、平地の側（明かり取り）を向いた片面だけ（cull：裏からは描かない）。平地の側からは今までどおり暗い壁に見え、
  // 地下の階の中からはガラス越しに外が見える（2026-11-14、附属図書館 地下 1 階の東の窓：ユーザーの目印「窓がこれのせいで外が見えない」）
  const segKind = pts.map((_, j) => {
    if (j + 1 >= pts.length || ground[j] == null || ground[j + 1] == null || !segs[j]) return null;
    if (!(ground[j] > tr.elev && ground[j + 1] > tr.elev)) return null;
    const no = nrm(pts[j], pts[j + 1]);
    const probe = [(pts[j][0] + pts[j + 1][0]) / 2 + no[0] * 0.6, (pts[j][1] + pts[j + 1][1]) / 2 + no[1] * 0.6];
    const fc = tr.f.faces?.[segs[j].i];
    if (!(basements.length && inBasement(basements, probe))) {
      if (cull && basementsCov && clearGlassFace(fc) && inBasement(basementsCov, probe)) return { see: true, cut: true, i: segs[j].i, top: tr.elev + fc.glass };
      return null;
    }
    return clearGlassFace(fc) ? { see: true, i: segs[j].i, top: tr.elev + fc.glass } : { see: false };
  });
  const keyOf = (j) => (segKind[j] ? (segKind[j].see ? `${segKind[j].cut ? "c" : "s"}${segKind[j].i}` : "t") : "w");
  // 土の帯の外端だけが掘った地下室へ入る角では、帯を室内の輪郭で止める。
  const soilEnd = (p, q) => {
    let end = 1;
    for (const { ring, holes } of basements) {
      if (!pointInRing(q[0], q[1], ring) || holes.some(h => pointInRing(q[0], q[1], h))) continue;
      let first = Infinity;
      for (const r of [ring, ...holes]) for (let i = 0; i < r.length; i++) {
        const t = crossT(p, q, r[i], r[(i + 1) % r.length]);
        if (t != null) first = Math.min(first, t);
      }
      end = Math.min(end, Number.isFinite(first) ? first : 0);
    }
    return end === 1 ? q : [p[0] + (q[0] - p[0]) * end, p[1] + (q[1] - p[1]) * end];
  };
  // 壁を立てる点が続くところ（上の色が同じで、土の帯・薄い壁・ガラスの上の梁のどれかが同じところ）ごとに1枚。
  // 色や種類の変わり目の点は両方の区間に入れる（すき間なく）
  for (let k = 0; k + 1 < pts.length; ) {
    if (ground[k] == null || ground[k + 1] == null) { k++; continue; }
    const key = keyOf(k);
    let j = k + 1;
    const rimAt = i => tr.f.faces?.[i]?.returnDepth ?? tr.f.deckRim?.[i] ?? WALL_T;
    const rimWidth = rimAt(segs[k].i);
    while (j + 1 < pts.length && ground[j + 1] != null && keyOf(j) === key && sameCol(tops[j], tops[k]) &&
        rimAt(segs[j].i) === rimWidth) j++;
    const run = pts.slice(k, j + 1);
    const gs = ground.slice(k, j + 1);
    const sk = segKind[k];
    if (!sk) {
      // 壁はふちから外へ WALL_T（地面の段差のつなぎ目をこの中に隠す）。表示の地面は、低い地面が高い側へ壁の外まで少しへこんで出る
      // （深い掘り下げで、壁のふちがのこぎりの歯のよう）ので、高い側へ WALL_CAP 広く：掘り下げ（外が高い）なら外へ、盛り（中が高い）なら中へ
      const inner = gs.map((g) => (g > tr.elev ? 0 : -out * WALL_CAP));
      const outer = gs.map((g) => out * (g > tr.elev ? WALL_T + WALL_CAP : rimWidth));
      const topFace = (deckTop || boardCap) && ((face, i) => gs[i] < tr.elev && gs[i + 1] < tr.elev &&
        (deckTop || (tr.f.faces?.[segs[k + i].i]?.deck && boardCap(face, tops[k]))));
      const edges = band(run, inner, outer);
      if (basements.length) {
        const outside = out > 0 ? 0 : 1;
        edges[outside] = edges[outside].map((q, i) => gs[i] > tr.elev ? soilEnd(run[i], q) : q);
      }
      const base = courtFillBase(tr.f);
      m.prism(...edges, gs.map((g) => Math.max(base,Math.min(tr.elev, g) - 0.3)), gs.map((g) => Math.max(tr.elev, g) - WALL_SINK), { top: tops[k], side: c }, { topFace });
    } else {
      // 外が地下の階：薄い壁（地下の階の中に土の帯を出さない）。透明なガラスなら、ガラスの上から上だけ（下の面も描く）
      const hi = gs.map((g) => Math.max(tr.elev, g) - WALL_SINK);
      const lo = gs.map((g, q) => (sk.see ? Math.min(sk.top, hi[q]) : Math.min(tr.elev, g) - 0.3));
      if (lo.some((v, q) => hi[q] - v > 0.01)) m.prism(...band(run, 0, out * WALL_IN), lo, hi, { top: tops[k], side: c, bottom: c }, { bottom: sk.see });
      if (sk.cut) {
        // ガラスのところ：portal があれば、ガラスの面を portal に（描くときその向こうの地形の奥行きを消す：明かり取りからガラス越しに
        // 図書館の中が見える。2026-11-14、ユーザー「明かり取りのガラスごしに図書館の中が見えない」）。なければ土の帯を平地の側を向いた
        // 片面で（地下の階の中からは裏＝描かない）
        for (let q = 0; q + 1 < run.length; q++) {
          const a = run[q], b = run[q + 1];
          const no = nrm(a, b);
          const z1a = Math.min(sk.top, hi[q]), z1b = Math.min(sk.top, hi[q + 1]);
          if (portal) {
            portal.quad([[a, tr.elev], [b, tr.elev], [b, z1b], [a, z1a]], [-no[0], -no[1], 0], c);
            continue;
          }
          const z0a = Math.min(tr.elev, gs[q]) - 0.3, z0b = Math.min(tr.elev, gs[q + 1]) - 0.3;
          cull.quad([[a, z0a], [b, z0b], [b, z1b], [a, z1a]], [-no[0], -no[1], 0], c);
        }
      }
    }
    k = j;
  }
  // 壁の帯の端が、出隅で開いたふち（坂道・階段が横切るところ）に続くとき：帯の端の面と、となりの辺の外向きのあいだに扇形のすき間が
  // あいて、ふちの外の掘った地面が見える（明かり取りの南東の角：南の壁の帯の端と、大階段の上の端）。そこを扇形の柱でふさぐ。
  // 坂道・階段の通り道にかかるところは、ふさがない
  const inPath = (q) => gaps.some(({ sl, hv }) => stripDistance(sl.xy, sl.cum, hv, q, sl.cv).D <= 0.02) || opens.some((o) => stripDistance(o.xy, o.cum, o.hwv, q, o.cv).D <= 0.02);
  const isOpen = (i) => ground[i] == null && !lintel[i];
  for (let i = 0; i < last; i++) {
    if (ground[i] == null) continue;
    const ip = i > 0 ? i - 1 : last - 1; // ふちは閉じている（最初と最後は同じ点）
    const inx = i + 1;
    const endRun = isOpen(inx) && ground[ip] != null; // 壁の帯の終わり（次の点から開く）
    const startRun = isOpen(ip) && ground[inx] != null; // 壁の帯の始まり（前の点まで開いている）
    if (!endRun && !startRun) continue;
    if (segKind[endRun ? ip : i]) continue; // 外が地下の階の薄い壁：帯の外に掘った地面は見えない（建物の中）
    const P = pts[i];
    const turn = (P[0] - pts[ip][0]) * (pts[inx][1] - P[1]) - (P[1] - pts[ip][1]) * (pts[inx][0] - P[0]);
    if (turn * out > 0) continue; // 出隅だけ
    const n1 = nrm(pts[ip], P);
    const n2 = nrm(P, pts[inx]);
    const a1 = Math.atan2(n1[1], n1[0]);
    let da = Math.atan2(n2[1], n2[0]) - a1;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    if (Math.abs(da) < 0.03) continue;
    const w = WALL_T + WALL_CAP;
    // 角の外を掘っていなくても、ふさぐ：表示の地面は半 px ずれるので、帯の下の掘った地面が帯の端の外にはみ出して見える
    const nSeg = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 8)));
    const fan = [P];
    for (let q = 0; q <= nSeg; q++) {
      const ang = a1 + (da * q) / nSeg;
      fan.push([P[0] + Math.cos(ang) * w, P[1] + Math.sin(ang) * w]);
    }
    if (fan.slice(1).some(inPath) || inPath([(fan[1][0] + fan[nSeg + 1][0]) / 2, (fan[1][1] + fan[nSeg + 1][1]) / 2])) continue;
    // 明かり取りが外壁に斜めに接する角でも、すき間をふさぐ扇形は建物の外だけに張る。
    const parts = ground[i] > tr.elev && basements.length
      ? polygonClipping.difference([fan], ...basements.map(({ ring, holes }) => [ring, ...holes]))
      : [[fan]];
    for (const [ring, ...holes] of parts) {
      // The rounded corners have the same underside as the straight
      // fill. Extending this fan to the DEM bottom cuts through the
      // glazing and leaves a solid wedge in the Taki light court.
      const low=Math.max(courtFillBase(tr.f),Math.min(tr.elev,ground[i])-.3);
      solidPoly(m, ring, low, Math.max(tr.elev, ground[i]) - WALL_SINK, deckTop && ground[i] < tr.elev ? null : tops[i], c, holes);
    }
  }
  // まぐさ：天井のある平地の口の上。天井からまわりの地面の高さの壁で、上の帯はとなりの壁と同じ（外へ WALL_T + WALL_CAP、上は地面 + 0.05）。
  // 口の両わきの点（壁の点）まで 1 点ずつ広げる（口の両わきの細い辺のすき間をふさぐ。壁の端の面が口のわきの面）
  for (let k = 0; k < pts.length; ) {
    const L = lintel[k];
    if (!L) { k++; continue; }
    let j = k;
    while (j + 1 < pts.length && lintel[j + 1] === L) j++;
    const a0 = k > 0 && ground[k - 1] != null ? k - 1 : k;
    const b0 = j + 1 < pts.length && ground[j + 1] != null ? j + 1 : j;
    if (b0 > a0) {
      const run = pts.slice(a0, b0 + 1);
      const tc = topColor ? topColor(tr.f, (() => { const no = nrm(pts[a0], pts[b0]); const mid = [(pts[a0][0] + pts[b0][0]) / 2, (pts[a0][1] + pts[b0][1]) / 2]; return [mid[0] + no[0] * (WALL_T + WALL_CAP + 0.4), mid[1] + no[1] * (WALL_T + WALL_CAP + 0.4)]; })()) || c : c;
      m.prism(...band(run, run.map(() => 0), run.map(() => out * (WALL_T + WALL_CAP))), run.map(() => L.under), run.map(() => L.top - WALL_SINK), { top: tc, side: c });
      // まぐさと、となりの壁の継ぎ目（壁の点 a0・b0）：別々の角柱なので、ふちが曲がる角（出隅）では、壁の帯の端と、口の線を後ろへ
      // 延ばした線（その先は天井のある平地のふた）のあいだに、三角のすき間があいて掘った地面が見える（明かり取りの南西の角：西の壁と
      // 地下 2 階の南西の口）。壁の帯の外の面の線と口の線の交わり M までの三角の柱でふさぐ
      const w = WALL_T + WALL_CAP;
      const dirOf = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
      // 線 p + λ·d と q + μ·e の交わり（[λ, μ]。平行なら null）
      const meet = (p, d, q, e) => {
        const den = d[0] * e[1] - d[1] * e[0];
        if (Math.abs(den) < 1e-6) return null;
        return [((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / den, ((q[0] - p[0]) * d[1] - (q[1] - p[1]) * d[0]) / den];
      };
      [[a0, a0 > 0 ? a0 - 1 : last - 1, a0 + 1, true], [b0, b0 - 1, b0 < last ? b0 + 1 : 1, false]].forEach(([i, ip, inx, atStart]) => {
        if (atStart ? a0 === k : b0 === j) return; // 壁の点まで広げたはしだけ
        if (segKind[atStart ? ip : i]) return; // となりが外の地下の階の薄い壁なら、すき間は建物の中（ふさがない）
        const P = pts[i];
        // 出隅だけ（ふちが外へ曲がる）。ほぼまっすぐなら、すき間はない
        const turn = (P[0] - pts[ip][0]) * (pts[inx][1] - P[1]) - (P[1] - pts[ip][1]) * (pts[inx][0] - P[0]);
        const dIn = dirOf(pts[ip], P);
        const dOut = dirOf(P, pts[inx]);
        if (Math.abs(dIn[0] * dOut[1] - dIn[1] * dOut[0]) < 0.02 || turn * out > 0) return;
        // 壁の帯（はしでは a0 の前、b0 の後ろ）と、口（まぐさ）の線
        const wallN = atStart ? nrm(pts[ip], P) : nrm(P, pts[inx]);
        const wallD = atStart ? dIn : [-dOut[0], -dOut[1]]; // 壁の帯の外の面の線を、角へ向かって延ばす向き
        const mouthD = atStart ? [-dOut[0], -dOut[1]] : dIn; // 口の線を、角から外へ延ばす向き
        const C = [P[0] + wallN[0] * w, P[1] + wallN[1] * w]; // 壁の帯の端の外の角
        const r = meet(C, wallD, P, mouthD);
        const M = r && r[0] >= 0 && r[0] <= 3 * w && r[1] >= 0 && r[1] <= 3 * w ? [C[0] + wallD[0] * r[0], C[1] + wallD[1] * r[0]] : null;
        if (!M) return;
        const z1 = Math.max(ground[i], L.top) - WALL_SINK;
        const z0 = Math.min(tr.elev, ground[i]) - 0.3;
        solidPoly(m, [P, C, M], z0, z1, tc, c);
      });
    }
    k = j + 1;
  }
  if (!look) return;
  // 辺ごとの面の見た目：壁のある区間（両端とも壁を立てる点）ごとに、段差の低いほうに向く面へ。
  // 区間 j は、ふちを細かくした点 j → j+1（densify と同じく、辺 i を ceil(長さ) 等分した何番目か）
  if (tr.f.faces) {
    // 盛りの面は、辺の両端で壁の帯の外の角（留め継ぎ）まで（出た角なら伸ばし、入った角なら縮める）
    const corners = offsetRingBy(tr.ring, tr.ring.map(() => WALL_T));
    for (let j = 0; j + 1 < pts.length; j++) {
      const se = segs[j];
      const fc = tr.f.faces[se.i];
      if (!fc || ground[j] == null || ground[j + 1] == null) continue;
      const gs = [ground[j], ground[j + 1]];
      const sunk = gs[0] + gs[1] > 2 * tr.elev; // 掘り下げ：面は中（ふちの上）、盛り：面は外（ふちから WALL_T 外）
      const no = nrm(pts[j], pts[j + 1]); // 外向き
      const d = sunk ? 0 : WALL_T;
      let [p, q] = [pts[j], pts[j + 1]].map((v) => [v[0] + no[0] * d, v[1] + no[1] * d]);
      if (!sunk && corners.length === tr.ring.length) {
        if (se.s0 < 1e-9) p = corners[se.i];
        if (se.s1 > se.L - 1e-9) q = corners[(se.i + 1) % tr.ring.length];
      }
      const lo = sunk ? [tr.elev, tr.elev] : gs;
      const hi = gs.map((g) => Math.max(tr.elev, g) - WALL_SINK);
      // 外が地下の階の透明なガラス：ガラスは半透明（向こうの建物の中が見える）。同じ線の建物の中のガラスの壁は描かない（glazed）
      const see = !!segKind[j]?.see;
      // Physical spacing of the feet is measured along the *outer* edge,
      // including the two mitres, not the shorter terrace boundary.
      let faceSpan=se;
      if (fc.piers && !sunk && corners.length===tr.ring.length) {
        const start=corners[se.i], end=corners[(se.i+1)%corners.length];
        const dist=v=>Math.hypot(v[0]-start[0],v[1]-start[1]);
        faceSpan={...se,s0:dist(p),s1:dist(q),L:dist(end)};
      }
      addFace(m, fc, faceSpan, p, q, lo, hi, sunk ? [-no[0], -no[1]] : no, look, see);
      if (see && glazed) glazed.push([p, q]);
    }
  }
  // 梁：両端は壁の中へ 0.3m 入れる。上は top（平らにした地面から）か、両端の外の地面
  (tr.f.beams || []).forEach((bm) => {
    const [a, b] = bm.coords.map(toXY);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const outside = (p, sg) => groundAt(toLngLat([p[0] + sg * u[0] * (WALL_T + 0.4), p[1] + sg * u[1] * (WALL_T + 0.4)]));
    const top = bm.top != null ? [tr.elev + bm.top, tr.elev + bm.top] : [outside(a, -1), outside(b, 1)];
    if (!top.every(Number.isFinite)) return;
    const line = [[a[0] - u[0] * 0.3, a[1] - u[1] * 0.3], [b[0] + u[0] * 0.3, b[1] + u[1] * 0.3]];
    const finish = bm.lining ? [.933,.932,.909,61/255] : c;
    m.prism(offsetLine(line, bm.width / 2), offsetLine(line, -bm.width / 2), top.map((t) => t - bm.depth), top, { top: finish, side: finish, bottom: finish }, { bottom: true });
  });
}

// 平地の壁の面（faces の1つ fc）を、区間 p→q（辺の上の se.s0〜se.s1 m）に描く。lo・hi は両端の面の下と上の標高、n は面の向き。
// ガラス（base〜glass。縦の桟は辺の始まりから pitch m ごと、横の桟は rows、下の端に枠、上の端に桟）と扉（doors：ガラスの下の端から
// DOOR_H の暗いガラスと枠）、れんが（ガラスの上から面の上まで。目地つき）。どれも壁の面から少し出す
const FACE_OFF = 0.012;
const MULL_W = 0.07; // 桟の幅（m）
const MULL_D = 0.05; // 桟の出（ガラスの面から）
const DOOR_H = 2.4;
const BRICK_COURSE = 0.3; // れんがの目地の間隔
// see（向こうの見えるガラス）：ガラスと扉のガラスは look.pane（半透明の段）に描く。桟・枠はそのまま
function addFace(m, fc, se, p, q, lo, hi, n, look, see = false) {
  const span = se.s1 - se.s0 || 1;
  const N = [n[0], n[1], 0];
  const u = [(q[0] - p[0]) / span, (q[1] - p[1]) / span]; // 辺の向き（区間の長さ = span）
  const at = (s, d) => { const t = (s - se.s0) / span; return [p[0] + (q[0] - p[0]) * t + n[0] * d, p[1] + (q[1] - p[1]) * t + n[1] * d]; };
  const zAt = (arr, s) => arr[0] + (arr[1] - arr[0]) * ((s - se.s0) / span);
  const gm = see && look.pane ? look.pane : m;
  // 面に平行な四角：辺の上の s0〜s1、下 b・上 t（標高の関数 s → z）、面から d 出して、角ごとの色（into に描く）
  const panel = (s0, s1, b, t, d, cs, into = m) => {
    const A = at(s0, d);
    const B = at(s1, d);
    const zb = [b(s0), b(s1)];
    const zt = [t(s0), t(s1)];
    if (zt[0] - zb[0] < 1e-3 && zt[1] - zb[1] < 1e-3) return;
    into.quadColors([[A, zb[0]], [B, zb[1]], [B, Math.max(zb[1], zt[1])], [A, Math.max(zb[0], zt[0])]], N, Array.isArray(cs[0]) ? cs : [cs, cs, cs, cs]);
  };
  // 桟（面から出た細い角材）：前の面と上の面と両わき
  const bar = (s0, s1, b, t, col) => {
    panel(s0, s1, b, t, FACE_OFF + MULL_D, col);
    const top = [at(s0, FACE_OFF), at(s1, FACE_OFF), at(s1, FACE_OFF + MULL_D), at(s0, FACE_OFF + MULL_D)];
    m.quad([[top[0], t(s0)], [top[1], t(s1)], [top[2], t(s1)], [top[3], t(s0)]], [0, 0, 1], col);
    [[s0, -1], [s1, 1]].forEach(([s, sg]) => {
      const a0 = at(s, FACE_OFF);
      const a1 = at(s, FACE_OFF + MULL_D);
      m.quad([[a0, b(s)], [a1, b(s)], [a1, t(s)], [a0, t(s)]], [u[0] * sg, u[1] * sg, 0], col);
    });
  };
  const flat = (z) => () => z;
  const base = (s) => zAt(lo, s) + (fc.base || 0);
  const gTop = (s) => Math.min(zAt(lo, s) + (fc.glass || 0), zAt(hi, s));
  if (fc.glass) {
    const [g0, g1] = courtGlass(fc,fc.frost ? look.frost : look.glass);
    const h = fc.glass - (fc.base || 0);
    const col = (s, z) => mix(g0, g1, Math.min(1, Math.max(0, (z - base(s)) / h)));
    const cs = (s0, s1) => [col(s0, base(s0)), col(s1, base(s1)), col(s1, gTop(s1)), col(s0, gTop(s0))];
    // 半透明のときは、扉のところはガラスを重ねない（扉のガラスだけ）
    const doorSpans = see ? (fc.doors || []).map(([d0, d1]) => [Math.max(se.s0, d0 * se.L), Math.min(se.s1, d1 * se.L)]).filter(([a, b]) => b - a > 1e-3).sort((x, y) => x[0] - y[0]) : [];
    let gs0 = se.s0;
    for (const [a, b] of doorSpans) {
      if (a > gs0 + 1e-3) panel(gs0, a, base, gTop, FACE_OFF, cs(gs0, a), gm);
      gs0 = Math.max(gs0, b);
    }
    if (se.s1 > gs0 + 1e-3) panel(gs0, se.s1, base, gTop, FACE_OFF, cs(gs0, se.s1), gm);
    // The double-height curtain wall has three pairs of doors. Emit
    // its frame and each pivot once, even with ground samples < 1 m.
    if (fc.motif === "wellScreen") {
      const head = s => Math.min(base(s) + fc.head, gTop(s));
      if (se.s0 < 1e-6) {
        wellScreen(m,base(0),fc.head,fc.glass);
        fc.doors.forEach(([a,b],i) => {
          pushAutoSpan(at,a*se.L,b*se.L,base(0)+.035,head(0),n,.012,true,i ? "wellPair" : "wellFirst");
        });
      }
      for (const [a,b] of doorSpans) panel(a,b,head,gTop,FACE_OFF,cs(a,b),gm);
      return;
    }
    if(fc.motif==="libraryPorch" && see) {
      const [a,b]=fc.doors[0].map(t=>t*se.L);
      if(a>=se.s0-1e-6 && a<se.s1-1e-6) {
        const z=base(a);
        pushAutoSpan(at,a,b,z,z+fc.head,n,-.064,false,fc.motif);
      }
      return;
    }
    // 0723 at 449.40. At the plaza vestibule only the sliding leaves
    // carry a shoe. No horizontal rail across the open threshold.
    if (fc.motif === "plazaEntry" && see) {
      const shoe = s => base(s) + .014;
      const head = s => Math.min(base(s) + 2.916, gTop(s));
      const [start,end] = fc.doors[0].map(t => t * se.L);
      if (start >= se.s0 - 1e-6 && start < se.s1 - 1e-6) {
        const sm = Math.min(se.s1,(start+end)/2);
        pushAutoSpan(at, start, end, base(sm), head(sm), n, -.066, false, fc.motif);
      }
      for (const [a,b] of doorSpans) panel(a,b,head,gTop,FACE_OFF,cs(a,b),gm);
      if (se.s0 < start) bar(se.s0,Math.min(se.s1,start),base,shoe,look.frame);
      if (se.s1 > end) bar(Math.max(se.s0,end),se.s1,base,shoe,look.frame);
      bar(se.s0,se.s1,head,s=>head(s)+.13,look.frame);
      for (const s of [start,end]) if (s >= se.s0 && s < se.s1) bar(s-.008,s+.008,base,head,look.frame);
      return;
    }
    // 扉：ガラスの下の端から DOOR_H の暗いガラス（両わきと上に枠）。半透明のとき、扉の上はふつうのガラス
    (fc.doors || []).forEach(([d0, d1]) => {
      const s0 = Math.max(se.s0, d0 * se.L);
      const s1 = Math.min(se.s1, d1 * se.L);
      if (s1 - s0 < 1e-3) return;
      const dt = (s) => Math.min(base(s) + DOOR_H, gTop(s));
      // 自動ドア（fc.auto）：板は campus3dDoors の自動ドアのレイヤーが開き具合ごとに描く（ここは口のまわりの枠と上の箱）。
      // 面が区間に分かれていても口は一つ：口の始まりを含む区間で、口ぜんぶ（d0〜d1）を積む（辺はまっすぐなので at は区間の外へものばせる）
      if (fc.auto) {
        const D0 = d0 * se.L, D1 = d1 * se.L;
        if (D0 >= se.s0 - 1e-6 && D0 < se.s1 - 1e-6) {
          const sm = Math.min(se.s1, Math.max(se.s0, (D0 + D1) / 2));
          pushAutoSpan(at, D0 + MULL_W, D1 - MULL_W, base(sm), dt(sm) - 0.1, n, -0.07, fc.swing);
        }
        bar(s0, s1, (s) => dt(s) - 0.1, (s) => dt(s) + 0.08, look.frame);
      } else panel(s0, s1, base, dt, FACE_OFF + 0.004, look.door, gm);
      if (see) panel(s0, s1, dt, gTop, FACE_OFF, [col(s0, dt(s0)), col(s1, dt(s1)), col(s1, gTop(s1)), col(s0, gTop(s0))], gm);
      bar(s0, s1, (s) => dt(s) - 0.1, dt, look.frame);
      [d0 * se.L, d1 * se.L].forEach((s) => {
        if (s < se.s0 - 1e-6 || s > se.s1 + 1e-6 || (Math.abs(s - se.s1) < 1e-6 && se.s1 < se.L - 1e-6)) return;
        bar(Math.max(0, s - MULL_W), Math.min(se.L, s + MULL_W), base, dt, look.frame);
      });
    });
    // 下の端の枠と上の端の桟、横の桟
    bar(se.s0, se.s1, base, (s) => base(s) + 0.12, look.frame);
    bar(se.s0, se.s1, (s) => gTop(s) - 0.08, gTop, look.frame);
    // 横の桟（扉の高さより下なら扉のところをあける）
    (fc.rows || []).forEach((r) => {
      const z = (s) => zAt(lo, s) + r;
      if (z(se.s0) >= gTop(se.s0)) return;
      let cuts = [[se.s0, se.s1]];
      if (r < (fc.base || 0) + DOOR_H) {
        (fc.doors || []).forEach(([d0, d1]) => {
          cuts = cuts.flatMap(([a, b]) => [[a, Math.min(b, d0 * se.L)], [Math.max(a, d1 * se.L), b]]).filter(([a, b]) => b - a > 1e-3);
        });
      }
      cuts.forEach(([a, b]) => bar(a, b, (s) => z(s) - 0.04, (s) => z(s) + 0.04, look.frame));
    });
    // 縦の桟：辺の始まりから pitch ごと（辺の両端にも）。区間の境目の桟は、始まりの側の区間で幅ぜんぶを描く
    const pitch = fc.pitch || 1.5;
    const k = Math.max(1, Math.round(se.L / pitch));
    for (let i = 0; i <= k; i++) {
      const s = (se.L * i) / k;
      if (s < se.s0 - 1e-6 || s > se.s1 + 1e-6 || (Math.abs(s - se.s1) < 1e-6 && se.s1 < se.L - 1e-6)) continue;
      bar(Math.max(0, s - MULL_W / 2), Math.min(se.L, s + MULL_W / 2), base, gTop, look.frame);
    }
  }
  // ウッドデッキの縁：上の DECK_FASCIA は木の板、その下は奥の暗いすき間と灰色の束（辺の始まりから DECK_POST m おき）
  if (fc.deck && look.deckFace) {
    const top = (s) => zAt(hi, s);
    if(fc.lawnLip){
      // 62/64: the external band, a narrow reveal, then a low beam
      // in deep shade. The supports keep the existing 90 cm spacing.
      const dark=(rgb,k)=>rgb.map((v,i)=>i===3?v:v*k);
      const a=se.s0,b=se.s1,ground=s=>zAt(lo,s);
      const sill=s=>Math.max(ground(s),top(s)-.049);
      const beam=s=>Math.max(ground(s),top(s)-.119);
      const wall=[at(a,.008),at(b,.008)],front=[at(a,.046),at(b,.046)];
      const side=dark(look.deckFace,.68);
      m.prism(wall,front,[sill(a),sill(b)],[top(a)+.022,top(b)+.022],
        {top:look.deckFace,side,bottom:dark(look.deckGap,.52)});
      panel(a,b,ground,sill,.009,dark(look.deckGap,.47));
      panel(a,b,beam,sill,.017,dark(look.deckFace,.29));
      const pitch=fc.postPitch;
      for(let k=Math.ceil((a-.052)/pitch-.5);(k+.5)*pitch-.052<b;k++){
        const center=(k+.5)*pitch;
        const l=Math.max(a,center-.052), r=Math.min(b,center+.052);
        if(r>l+.005)panel(l,r,ground,beam,.015,dark(look.deckPost,.282));
      }
      return;
    }
    const fb = (s) => Math.max(zAt(lo, s), top(s) - (fc.piers ? .086 : DECK_FASCIA));
    if (fc.piers) {
      const ground=s=>zAt(lo,s);
      bar(se.s0,se.s1,fb,top,look.deckFace);
      panel(se.s0,se.s1,ground,fb,FACE_OFF,look.deckGap);
      const pad=.15, pitch=(se.L-2*pad)/(fc.piers-1);
      for(let k=0;k<fc.piers;k++) {
        const center=pad+k*pitch;
        const a=Math.max(se.s0,center-.063), b=Math.min(se.s1,center+.063);
        if (b<=a || fb(a)+fb(b)<=ground(a)+ground(b)+.002) continue;
        bar(a,b,ground,fb,look.deckPost);
      }
      return;
    }
    panel(se.s0, se.s1, fb, top, FACE_OFF, look.deckFace);
    panel(se.s0, se.s1, (s) => zAt(lo, s), fb, FACE_OFF, look.deckGap);
    const pitch = fc.postPitch || DECK_POST;
    const k0 = Math.ceil((se.s0 - 0.08) / pitch - 0.5);
    for (let k = k0; (k + 0.5) * pitch - 0.08 < se.s1; k++) {
      const c0 = (k + 0.5) * pitch;
      const a = Math.max(se.s0, c0 - 0.08), b = Math.min(se.s1, c0 + 0.08);
      if (b - a < 0.01) continue;
      panel(a, b, (s) => zAt(lo, s), fb, FACE_OFF + 0.004, look.deckPost);
    }
  }
  // れんが：ガラスの上（ガラスがなければ面の下）から上まで。目地は下の地面から BRICK_COURSE ごと
  if (fc.brick) {
    const from = fc.glass ? gTop : (s) => zAt(lo, s);
    const to = (s) => zAt(hi, s);
    panel(se.s0, se.s1, from, to, FACE_OFF, look.brick);
    for (let z = BRICK_COURSE; z < 80; z += BRICK_COURSE) {
      const zl = (s) => zAt(lo, s) + z;
      if (zl(se.s0) > to(se.s0) - 0.05 && zl(se.s1) > to(se.s1) - 0.05) break;
      if (zl(se.s0) < from(se.s0) + 0.05 || zl(se.s0) > to(se.s0) - 0.05) continue;
      panel(se.s0, se.s1, zl, (s) => zl(s) + 0.025, FACE_OFF + 0.003, look.brickLine);
    }
  }
}

// 線分 a-b と c-d が交わる、a-b の上の位置（0〜1 のあいだ。交わらなければ null）
function crossT(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]];
  const s = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-12) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  const u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t > 1e-9 && t < 1 - 1e-9 && u >= -1e-9 && u <= 1 + 1e-9 ? t : null;
}
const closeRing = (r) => [...r, r[0]];
const openRing = (r) => r.length > 1 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1] ? r.slice(0, -1) : r;

// くり抜きの床と天井の高さ（地面から m）：点ごとの高さ（floors・ceils。null の点は bottom・top）を、くり抜きの形を三角形に
// 分けて平らな面で結ぶ（点のあいだは連続した斜めの面）。tris は三角形ごとの平面の式 [a, b, c]（高さ = a·x + b·y + c）
const planeVal = (fn, p) => fn[0] * p[0] + fn[1] * p[1] + fn[2];
export function carveSurfaces(cr, cv) {
  const fl = cr.map((_, i) => cv.floors?.[i] ?? cv.bottom);
  const ce = cv.top == null ? null : cr.map((_, i) => Math.max(fl[i] + 0.3, cv.ceils?.[i] ?? cv.top));
  const flat = (v) => v.every((x) => Math.abs(x - v[0]) < 1e-6);
  const sloped = !flat(fl) || (ce && !flat(ce));
  if (!sloped) return { sloped, tris: [], floorAt: () => fl[0], ceilAt: ce ? () => ce[0] : null };
  const plane = (i, j, k, v) => {
    const p = cr[i];
    const dq = [cr[j][0] - p[0], cr[j][1] - p[1]];
    const dr = [cr[k][0] - p[0], cr[k][1] - p[1]];
    const d = dq[0] * dr[1] - dr[0] * dq[1];
    if (Math.abs(d) < 1e-9) return [0, 0, (v[i] + v[j] + v[k]) / 3];
    const a = ((v[j] - v[i]) * dr[1] - (v[k] - v[i]) * dq[1]) / d;
    const b = (dq[0] * (v[k] - v[i]) - dr[0] * (v[j] - v[i])) / d;
    return [a, b, v[i] - a * p[0] - b * p[1]];
  };
  const idx = earcut(cr.flat(), null, 2);
  const tris = [];
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const [i, j, k] = [idx[t], idx[t + 1], idx[t + 2]];
    tris.push({ ring: [cr[i], cr[j], cr[k]], fl: plane(i, j, k, fl), ce: ce ? plane(i, j, k, ce) : null });
  }
  // 点 p のある三角形（ふちの上や少し外なら、いちばん近い三角形）
  const triAt = (p) => {
    let best = null;
    for (const t of tris) {
      const [a, b, c] = t.ring;
      const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (Math.abs(d) < 1e-12) continue;
      const w1 = ((b[1] - c[1]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[1])) / d;
      const w2 = ((c[1] - a[1]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[1])) / d;
      const out = Math.max(0, -w1, -w2, -(1 - w1 - w2)); // 外にはみ出している量
      if (!best || out < best.out) best = { t, out };
    }
    return best ? best.t : tris[0];
  };
  return { sloped, tris, floorAt: (p) => planeVal(triAt(p).fl, p), ceilAt: ce ? (p) => planeVal(triAt(p).ce, p) : null };
}
// 線分 p→q を step m ごとの点に
const stepsAlong = (p, q, step = 0.5) => {
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step));
  return Array.from({ length: n + 1 }, (_, k) => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
};

// くり抜きの点のうち、建物のふちから REACH m 以内のものは、ふちの外 OUT m へ出す：ふちに合わせて（吸い付かせて）描いたのに
// ふちとの細いすき間やふちちょうどの重なりで、建物の端が薄く残らないように。角の近く（両どなりの辺とも近い）なら角の外へ
const REACH = 0.8;
const OUT = 0.3;
export function reachOut(cr, ring) {
  const n = ring.length;
  const out = ringArea(ring) > 0 ? 1 : -1; // 左回りなら外は辺の右
  const edges = ring.map((a, i) => {
    const b = ring[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { a, b, l, nrm: [((b[1] - a[1]) / l) * out, (-(b[0] - a[0]) / l) * out] };
  });
  return cr.map((p) => {
    const near = [];
    edges.forEach((e, i) => {
      const t = Math.max(0, Math.min(1, ((p[0] - e.a[0]) * (e.b[0] - e.a[0]) + (p[1] - e.a[1]) * (e.b[1] - e.a[1])) / (e.l * e.l)));
      const q = [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d <= REACH) near.push({ i, q, d });
    });
    if (!near.length) return p;
    near.sort((x, y) => x.d - y.d);
    const e0 = near[0];
    // 角：いちばん近い辺のとなりの辺も近く、その角の点が近い
    const other = near.find((x) => x.i === (e0.i + 1) % n || x.i === (e0.i - 1 + n) % n);
    if (other) {
      const vi = other.i === (e0.i + 1) % n ? (e0.i + 1) % n : e0.i;
      const v = ring[vi];
      if (Math.hypot(p[0] - v[0], p[1] - v[1]) <= REACH * 1.5) {
        const m = [edges[e0.i].nrm[0] + edges[other.i].nrm[0], edges[e0.i].nrm[1] + edges[other.i].nrm[1]];
        const ml = Math.hypot(m[0], m[1]) || 1;
        return [v[0] + (m[0] / ml) * OUT * 1.5, v[1] + (m[1] / ml) * OUT * 1.5];
      }
    }
    const nr = edges[e0.i].nrm;
    return [e0.q[0] + nr[0] * OUT, e0.q[1] + nr[1] * OUT];
  });
}

// 建物（地図の建物の置きかえ）：屋根（斜めに切る面ごとに平らな多角形に分けて張る＝roofPieces）と、まわりの壁。地面は MapLibre の
// fill-extrusion と同じく形の点の平均の位置で測り（屋上の高さはそこから）、下は形の点でいちばん低い地面より 1m 下まで。
// 地面まで切れたところ（屋根の高さ 0）は建物がない。
// くり抜き（ベランダ・テラス）：建物と重なるところの床（床の高さ）と天井（天井の高さ。上まで抜けていれば屋根ごと無し）、
// 外の壁はそこだけ床から天井まであけ、くり抜きのふちの奥の壁と、床のふちの手すり壁（1.1m）を立てる。clip は polygon-clipping
// （なければくり抜かない）
const ROOF_MIN = 0.05;
const CARVE_SLAB = 0.3; // 中の見える殻で、くり抜き（テラス）の床の下の面を描く厚さ（m）
const RAIL_H = 1.1;
const RAIL_T = 0.12;
const PLANT_DEPTH = 0.9; // 段々の屋根で、これより奥行きのある段だけ植え込みにする（m）
const PLANT_CHUNK = 2; // 植え込みかどうかを決める区切り（東西 m ごと）
// look は見た目（buildMesh）：ガラスの色 [下, 上]・窓の桟・屋上の緑・軒の色
// 中の見える建物の殻（look.pane のある addBuilding）：m の縦の面（m.quad の、xy が 2 点の四角）のうち、窓の穴（holes：{ a, b（壁の線の上の
// 両はし）, z0, z1（標高）}）と同じ面（線から HOLE_TOL m 以内）にあるものは、穴のところを除いて描く。窓の枠・ガラス（面から WIN_OFF 外）はそのまま
const HOLE_TOL = 0.012;
const SEE_THROUGH_WIN = new Set(["glass", "glassdoor", "autodoor", "opening"]);
// 自動ドアの口（campus3dDoors.js が開き具合ごとに板を描く）。buildMesh のあいだだけ配列（建物の窓 autodoor・平地の面の auto の扉・
// 階の壁の auto の扉がここに足す）。{ a, b, z0, z1, n, off, kind }
let autoDoors = null;
let autoPsd = null; // ホームドアの戸の口（buildMesh のあいだだけ）
let autoEsc = null; // エスカレーター（段は campus3dEscalator が時刻に合わせて描く。buildMesh のあいだだけ）
let autoClocks = null; // 計算式の時計の面（光る字は campus3dMathClock が分ごとに描く。buildMesh のあいだだけ）
// 階の物の字（木の板の表示・貼り紙。campus3dInterior は campus3dMesh を読み込めないので ctx で渡す）
const FLOOR_TEXT = { planeText, textWidth };
export const pushAutoDoor = (d) => {
  if (autoDoors) autoDoors.push(d);
};
// 自動ドアの口（辺の上の s0〜s1。at(s, d) が平面の点）を積む。AUTO_BI_MIN m 以上は両引き、それより狭いと片引き。
// AUTO_MAX m より広い口は、両わきに口の 1/4 ずつのはめ殺しのガラス（side）を立て、まん中の半分を両引きの扉に（板ははめ殺しの裏へ引く）
const AUTO_MAX = 3.2;
const AUTO_BI_MIN = 1.5;
export function pushAutoSpan(at, s0, s1, z0, z1, n, off, swing = false, motif = null) {
  const W = s1 - s0;
  if (W < 0.2) return;
  const d = { a: at(s0, 0), b: at(s1, 0), z0, z1, n: [n[0], n[1]], off, kind: W >= AUTO_BI_MIN ? "bi" : "single" };
  if (motif) d.motif = motif;
  if (swing) d.kind = "swing";
  else if (W > AUTO_MAX) d.side = W / 4;
  pushAutoDoor(d);
}
function holedMesh(m, holes) {
  if (!holes.length) return m;
  const out = Object.create(m);
  out.quad = function (p, n, c) {
    const parts = cutHoles(p, holes);
    if (!parts) return m.quad.call(this, p, n, c);
    for (const q of parts) m.quad.call(this, q, n, c);
  };
  return out;
}
// 縦の四角 p から穴を除いた四角の並び（穴が関係なければ null）。下と上の端は両はしの間でまっすぐ
function cutHoles(p, holes) {
  const xy = [];
  for (const [q] of p) if (!xy.some((v) => Math.abs(v[0] - q[0]) < 1e-6 && Math.abs(v[1] - q[1]) < 1e-6)) xy.push(q);
  if (xy.length !== 2) return null;
  const [A, B] = xy;
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  if (L < 1e-3) return null;
  const u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  const sOf = (q) => (q[0] - A[0]) * u[0] + (q[1] - A[1]) * u[1];
  const dOf = (q) => Math.abs((q[0] - A[0]) * u[1] - (q[1] - A[1]) * u[0]);
  const zA = p.filter(([q]) => sOf(q) < L / 2).map(([, z]) => z);
  const zB = p.filter(([q]) => sOf(q) >= L / 2).map(([, z]) => z);
  if (!zA.length || !zB.length) return null;
  const bA = Math.min(...zA), tA = Math.max(...zA), bB = Math.min(...zB), tB = Math.max(...zB);
  const rel = [];
  for (const h of holes) {
    if (dOf(h.a) > HOLE_TOL || dOf(h.b) > HOLE_TOL) continue;
    let s0 = sOf(h.a);
    let s1 = sOf(h.b);
    if (s0 > s1) [s0, s1] = [s1, s0];
    s0 = Math.max(0, s0);
    s1 = Math.min(L, s1);
    const zt = Math.max(h.z1, h.z1b ?? h.z1);
    if (s1 - s0 < 1e-3 || zt <= Math.min(bA, bB) + 1e-4 || h.z0 >= Math.max(tA, tB) - 1e-4) continue;
    // 上の端（斜めの口なら、穴の a の端からの長さで z1 → z1b。アーチの窓なら穴の幅いっぱいの弧）。面の上の位置 s の高さ
    const ha = sOf(h.a), hb = sOf(h.b), hl = hb - ha;
    const lo = Math.min(ha, hb), hw = Math.abs(hl);
    const topAt = h.arch > 0 && hw > 1e-6 ? (sv) => archTop(sv - lo, hw, h.arch, h.z1) : h.z1b == null || Math.abs(hl) < 1e-6 ? () => h.z1 : (sv) => h.z1 + ((h.z1b - h.z1) * (sv - ha)) / hl;
    // アーチの窓は弧を ARCH_SEG の区切りで折れ線にする（区切りの点ごとに縦の帯を分ける）
    const breaks = h.arch > 0 && hw > 1e-6 ? Array.from({ length: ARCH_SEG + 1 }, (_, k) => lo + (hw * k) / ARCH_SEG).filter((v) => v >= s0 - 1e-6 && v <= s1 + 1e-6) : [];
    rel.push({ s0, s1, z0: h.z0, topAt, breaks });
  }
  if (!rel.length) return null;
  const P = (s) => [A[0] + u[0] * s, A[1] + u[1] * s];
  const bot = (s) => bA + ((bB - bA) * s) / L;
  const top = (s) => tA + ((tB - tA) * s) / L;
  const xs = [...new Set([0, L, ...rel.flatMap((h) => [h.s0, h.s1, ...h.breaks])])].sort((x, y) => x - y);
  const parts = [];
  const push = (sa, sb, la, lb, ua, ub) => {
    if (ua > la + 1e-4 || ub > lb + 1e-4) parts.push([[P(sa), la], [P(sb), lb], [P(sb), Math.max(lb, ub)], [P(sa), Math.max(la, ua)]]);
  };
  for (let i = 0; i + 1 < xs.length; i++) {
    const sa = xs[i], sb = xs[i + 1];
    if (sb - sa < 1e-4) continue;
    const sm = (sa + sb) / 2;
    const hs = rel.filter((h) => h.s0 < sm && h.s1 > sm).sort((x, y) => x.z0 - y.z0);
    let la = bot(sa), lb = bot(sb);
    for (const h of hs) {
      push(sa, sb, la, lb, Math.min(h.z0, top(sa)), Math.min(h.z0, top(sb)));
      la = Math.max(la, h.topAt(sa));
      lb = Math.max(lb, h.topAt(sb));
    }
    push(sa, sb, la, lb, top(sa), top(sb));
  }
  return parts;
}

// 植え枡と丸鉢。外壁の上端から土を少し下げ、縁の厚みを見せる。
function addPlanterTop(m, footprint, z, wall, look, id) {
  const ring = openRing(footprint);
  const area = Math.abs(ringArea(ring));
  const lip = area < 1 ? 0.035 : 0.075;
  const inner = offsetRingBy(ring, ring.map(() => -lip));
  const soil = z - 0.09, earth = mix(look.planter, look.canopy, 0.65);
  m.polygon([inner], soil, [0, 0, 1], earth);
  const side = ringArea(ring) > 0 ? 1 : -1;
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length, a = inner[i], b = inner[j];
    m.quad([[ring[i], z], [ring[j], z], [b, z], [a, z]], [0, 0, 1], wall);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    m.quad([[a, soil], [b, soil], [b, z], [a, z]], [-(b[1] - a[1]) * side / len, (b[0] - a[0]) * side / len, 0], wall);
  }
  const rnd = seeded(hashStr(id)), bark = mix(earth, look.planter, 0.45);
  const xs = inner.map(p => p[0]), ys = inner.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), dx = Math.max(...xs) - x0, dy = Math.max(...ys) - y0;
  const want = area < 1 ? 1 : Math.min(16, Math.ceil(area * 0.8));
  for (let tries = 0, placed = 0; placed < want && tries < 10 * want; tries++) {
    const p = [x0 + rnd() * dx, y0 + rnd() * dy];
    if (!pointInRing(...p, inner)) continue;
    placed++;
    const h = 0.17 + rnd() ** 2 * 0.77, leafy = rnd() > 0.38;
    const fork = [p[0] + (rnd() - 0.5) * 0.09, p[1] + (rnd() - 0.5) * 0.09];
    addTube(m, [p, soil], [fork, soil + h * 0.63], 0.013, bark, 5);
    for (let k = 0; k < 4; k++) {
      const angle = (k + rnd()) * Math.PI / 2, spread = 0.05 + rnd() * 0.16;
      const tip = [fork[0] + spread * Math.cos(angle), fork[1] + spread * Math.sin(angle)];
      const top = soil + h * (0.69 + 0.31 * rnd());
      addTube(m, [fork, soil + h * 0.63], [tip, top], 0.006, bark, 4);
      if (leafy) addBlob(m, [...tip, top], [0.067, 0.054, 0.09], look.vine[k % 3], rnd, { sphere: ICO0, lump: 0.15 });
    }
  }
}

// Each traced terrace turns slightly around the fan. Measure the decking and the
// joists in the same axes, before the terrace is cut into visible polygons.
function terraceBoardAxes(ring) {
  let length = 0, u = [1, 0];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1];
    const L = Math.hypot(dx, dy);
    if (L <= length) return;
    length = L;
    u = [dx / L, dy / L];
  });
  if (u[0] < 0) u = [-u[0], -u[1]];
  return [u, [-u[1], u[0]]];
}

const projectOn = (p, axis) => p[0] * axis[0] + p[1] * axis[1];
const DECK_LIP = 0.05;

// Steelwork under the part projecting beyond the facade. Intersect each
// member with all rings, so it stops at cutouts and at the building wall.
function addTerraceOutriggers(m, full, outside, axes, zt, steel, crossBeams) {
  const ribs = (along, across, pitch, width, depth, drop, minRows) => {
    const stations = full.map(p => projectOn(p, across));
    const lo = Math.min(...stations), span = Math.max(...stations) - lo;
    const count = Math.max(minRows, Math.ceil(span / pitch));
    for (let j = 0; j < count; j++) {
      const at = lo + (j + 0.5) * span / count, cuts = [];
      for (const ring of outside) ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length];
        const ha = projectOn(a, across) - at, hb = projectOn(b, across) - at;
        if ((ha < 0) === (hb < 0)) return;
        const t = ha / (ha - hb);
        cuts.push(projectOn(a, along) + t * (projectOn(b, along) - projectOn(a, along)));
      });
      cuts.sort((a, b) => a - b);
      const point = s => [at * across[0] + s * along[0], at * across[1] + s * along[1]];
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        if (cuts[k + 1] - cuts[k] < 0.09) continue;
        const line = [point(cuts[k] + 0.025), point(cuts[k + 1] - 0.025)];
        const top = line.map(p => zt(p) - DECK_LIP - drop);
        m.prism(offsetLine(line, width / 2), offsetLine(line, -width / 2),
          top.map(z => z - depth), top, { top: steel, side: steel }, { bottom: true });
      }
    }
  };
  if (crossBeams) {
    // 西側の庇は細長い辺が壁に沿い、腕木は壁から通りへ張り出す。
    ribs(axes[0], axes[1], 0.65, 0.058, 0.06, 0, 2);
    ribs(axes[1], axes[0], 1.75, 0.095, 0.17, 0.06, 1);
    const [u, v] = axes, diag = [(u[0] + v[0]) * Math.SQRT1_2, (u[1] + v[1]) * Math.SQRT1_2];
    ribs(diag, [-diag[1], diag[0]], 1.25, 0.047, 0.05, 0.067, 1);
  } else {
    ribs(axes[1], axes[0], 0.44, 0.045, 0.062, 0, 1);
    ribs(axes[0], axes[1], 0.96, 0.09, 0.14, 0.062, 2);
  }
}

function addBuilding(m, f, groundAt, c, clip = null, look = null) {
  if(f.id==="i1-stair-e" || f.id==="i1-stair-w") f=i1Flight(f);
  if (!clip && f.boardStyle === "openFrame") clip = polygonClipping;
  const ring = f.coords.map(toXY);
  if (ring.length < 3) return;
  const mean = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]);
  const g0 = groundAt(f.groundRef || toLngLat(mean));
  const gs = ring.map((p) => groundAt(toLngLat(p))).filter(Number.isFinite);
  if (!Number.isFinite(g0) || !gs.length) return;
  if(look && f.gatePiece)return gateHouse(m,f.gatePiece,g0,look,ring);
  if(look && f.pointACorner)return pointACorner(m,ring,g0,look);
  if(look && f.junctionStore)storeHeader(m,ring,g0,look.veil,f.junctionStore);
  if(look && f.frontSite)frontFacade(m,f,g0,addTube);
  if(look && f.stationShop)stationShops(m,f,ring,g0,look,addTube);
  if(f.court8)return courtEight(m,f,g0);
  if(f.westFan!=null)return fanStep(m,f,ring,g0,c);
  if(look && f.westWing){
    wingDetails(m,f,g0,addTube);
    const k=f.westWing==="c" ? .936 : .853;
    c=[k*c[0],k*c[1],k*c[2],c[3]];
  }
  if(look && f.clubWest)clubWestFacade(m,ring,g0,look.districtNight||0);
  if(f.honkanPendant)return porchPendant(m,mean,g0,look?.districtNight||0);
  if(f.archPorch){
    porchCeiling(m,g0,f.porchCornice===true);
    porchSigns(m,g0,look?.districtNight||0);
  }
  if(look && f.storeYard)return storeYard(m,f,g0,look.districtNight||0);
  if(look && f.southNorthFace)northFacade(m,g0,f.workshopHost);
  if(look && f.rearPlinth)return;
  if(look && f.rearService)serviceFace(m,g0);
  if(look && f.landingEntry)landingScreen(m,look.glassy,g0,pushAutoDoor);
  if(look && f.northTiles)landingTile(m,g0);
  if(look && f.northPiece)return northPiece(m,f,g0);
  if(look && f.s2Workshop)return workshopPiece(m,f,g0,look,pushAutoDoor);
  if(look && f.westFinish)c=f.westFinish;
  if(look && (f.westPiece || f.westDirectory) && entryPiece(m,f,g0,look))return;
  if(look && f.westEightGlass)eightGlass(m,look.pane,g0);
  if(look && f.westEightHood)return eightCanopy(m,g0);
  if(look && (f.westEightPost || f.westSeat==="cube"))return eightPost(m,f,g0);
  if(look && f.circleShaft)return circleShaft(m,g0,!!look.pane);
  if(look && f.coopFacade)return coopFacade(m,g0,look,pushAutoDoor);
  if(look && f.coopCanopy)return coopCanopy(m,g0);
  if(look && f.coopService)c=[.872,.867,.855,124/255];
  if(look && f.coopMeter)return coopMeter(m,g0);
  if(look && (f.laneBin||f.westBin))return collectionBox(m,g0,f.westBin);
  if(look && f.shelter)return westShelter(m,g0,f.shelterSpan);
  if(look && f.shelterPost)return westPost(m,g0,f.shelterPost);
  if(look && f.binScreen)return screenWall(m,g0);
  if(look && (f.lanePipe||f.lanePost))return lanePipe(m,g0,f.lanePost);
  if(look && f.laneGround)laneFacade(m,g0,look,pushAutoDoor,f.laneReturn);
  if(look && f.laneEave)return laneEave(m,g0);
  if(look && f.laneUpper)laneUpper(m,g0,look,f.laneWing);
  if(look && f.circleUpper)circleUpper(m,look,g0);
  if(look && f.circleHead)circleHead(m,f.circleHead,g0);
  if(look && f.coopFeet)return;
  if(look && f.coopPier)c=[.911,.903,.886,126/255];
  if(look && f.circleRail)return circleRail(m,g0);
  if(look && f.circleWashbasin)return circleSink(m,g0);
  if(look && f.circleWestEntry)circleEntry(m,g0,pushAutoDoor,f.circleGuard);
  if(f.southLane)return laneModel(m,g0,f.southLane,look?.districtNight||0);
  if(f.precinctPart)return;
  if(look && f.southFive)return southFive(m,f,look.districtNight||0,
    {addTube,addBlob,ICO0,seeded,glass:look.glassy,addDoor:pushAutoDoor});
  if(look && f.southDistrict)districtFront(m,f,g0,pushAutoDoor,planeText);
  if(look && f.circlePiloti)circlePiloti(m,g0);
  if(look && f.circlePier)c=[.951,.877,.848,126/255];
  if(look && f.circleCheek)c=[.719,.707,.705,126/255];
  if(look && f.storeSouthSide)return storeSouthSide(m,g0);
  if(look && f.storeCanopy)return storeCanopy(m,look.glassy,g0);
  if(look && f.storeUpper)c=storeUpperWall(m,g0);
  if(look && f.westUpper)c=westUpper(m,g0);
  if(look && f.westCurtain)westCurtain(m,g0);
  if(look && f.storeCourt)c=courtWall();
  if(look && f.threeFoot)return; // Ground collision for the steelwork, drawn by its host.
  if(look && f.threeCanopy)return threeCanopy(m,g0);
  if(look && f.threeFacade){
    c=threeFacade(m,g0);
    threeDoors(m,look.glassy,g0,pushAutoDoor);
  }
  if(look && f.courtReturn)courtReturn(m,g0,f.threeFacade);
  if(look && f.storeArcade==="disc")return courtLamp(m,g0,f.westLamp);
  if(look && f.storeArcade)return storeArcade(m,f,g0,look,pushAutoDoor);
  if(look && f.storePier!=null)return storeFront(m,f,g0,look.glassy,look.storePrints);
  if(look && f.storeFront){
    storeFront(m,f,g0,look.glassy);
    f={...f,panels:[]};
  }
  if(look && (f.stationBase || f.stationTerrace || f.stationUnit!=null)) {
    hospitalTexture(m,f,ring,g0,look.districtNight||0,{planeText,textWidth});
  }
  if(look && (f.stationBox || f.stationBay || f.stationLamp || f.stationPot || f.stationDrinks)) {
    forecourtDetail(m,f,ring,g0,look.districtNight||0);
  }
  if (f.id==="se2-main" && look) {
    f=southLabFront(m,f,ring,g0,look.districtNight||0,toXY,toLngLat);
    c=[c[0]*.827,c[1]*.822,c[2]*.78,c[3]];
  }
  if (f.id==="s6-main" && look) {
    f=southSixShell(f,g0);
    if (f.southSix) {
      c=withFinish(c,CLADDING);
      southSixRoof(m,f,ring,g0,look.districtNight||0);
      f=southSixFront(m,f,ring,g0,look.districtNight||0);
    }
  }
  if (f.id?.startsWith("i3-") && look) f = ishikawadaiThree(m, f, ring, g0, look.districtNight || 0, groundAt, {planeText,textWidth,addTube,glass:look.glassy});
  if(look && (f.id?.startsWith("i2-") || f.id?.startsWith("i6-"))){
    const court=courtBuilding(m,f,ring,g0,c,look,{addTube,planeText,textWidth,addBlob,seeded,ICO0});
    if(!court)return;
    ({f,c,look}=court);
  }
  if (f.id?.startsWith("i1-") && look) {
    const night=look.districtNight||0;
    if(f.gallery)return i1Galleries(m,look.glassy,f.gallery,g0,night,addBeam);
    if(ishikawadaiRoof(m,f,ring,g0,night))return;
    if(!f.frame && fitsI1(f)){
      if(f.id==="i1-base")serviceOne(m,night,{groundAt,addTube,wells:f.i1Wells});
      f=ishikawadaiOne(m,f,g0,night,look.glassy,{ring,addDoor:pushAutoDoor,addBeam,addTube,planeText,textWidth});
      if(!f)return;
    }
  }
  if (look && f.lectureFront)return southLecture(m,f,look.districtNight||0,{addTube});
  if (look && f.seven && sevenBuilding(m,f,ring,g0,look.districtNight||0,
    {addTube,glass:look.glassy,addDoor:pushAutoDoor,planeText,textWidth,groundAt}))return;
  if (look && f.elsi) {
    if(f.eastFlight)return eightSteps(m,g0,look.districtNight||0,{addTube,addDoor:pushAutoDoor});
    c=eightFront(m,f,g0,look.districtNight||0,
      {addTube,glass:look.glassy,planeText,textWidth,addBlob,ICO0,seeded,plantings:look.plantings});
    if(!c)return;
  }
  if (look && f.five) {
    c=fiveExterior(m,f,ring,g0,look.districtNight||0,
      {addTube,glass:look.glassy,addDoor:pushAutoDoor,planeText,textWidth,addBlob,ICO0,seeded,plantings:look.plantings});
    if(!c)return;
  }
  if (look && f.id==="oky-b-i4" && ishikawadaiFour(m,f,ring,g0,look.districtNight||0,
    {addTube,glass:look.glassy,addDoor:pushAutoDoor,planeText,textWidth,groundAt}))return;
  if (look && f.id==="oky-b-i9" && ishikawadaiNine(m,f,ring,g0,look.districtNight||0,
    {addTube,glass:look.glassy,addDoor:pushAutoDoor,planeText,textWidth,addBlob,ICO0,seeded,plantings:look.plantings}))return;
  if (look && f.id==="oky-b-kokusai" && internationalHouse(m,f,ring,look.districtNight||0,
    {addTube,glass:look.glassy,addDoor:pushAutoDoor,planeText,textWidth,addBlob,ICO0,seeded,plantings:look.plantings}))return;
  if (look && (f.id===familyId || f.id===singleId) &&
      residences(m,f,ring,look.districtNight||0,{addTube,seeded,groundAt,plantings:look.plantings}))return;
  if (look && (f.id==="oky-b-aux-115" || f.id==="oky-b-aux-101") &&
      houseServices(m,f,ring,look.districtNight||0,{addTube}))return;
  if (f.eastOffice || f.eastPair || f.id?.startsWith("oky-b-")) addDistrictDetails(m, f, ring, g0, c, look?.districtNight || 0, {planeText,textWidth});
  if (f.id?.startsWith("hon-") && look) {
    honkanRooftop(m,f,ring,g0,c,look.districtNight||0);
    addHonkan(m,f,ring,g0,c,look.districtNight||0,look.glassy);
    f=honkanOpenings(f,ring);
  }
  // 壁の下の端は地面の 1m 下（坂でも地面とのすき間が出ないように）。屋内の小さなもの（indoor：券売機など）は平らな床に置くので床のすぐ下まで
  // （1m 下まで下ろすと、大岡山駅の券売機が下のエスカレーターの箱の中に白く突き出た。2026-11-11）
  const bot = Math.min(g0, ...gs) - (f.indoor ? 0.05 : 1);
  // 宙に浮いた建物（base）：外の壁は下の面（船底の形なら点ごと）から。下の面は下向きに描く
  const soff = buildingSoffit(f, ring);
  const bAt = (p) => (soff ? g0 + soff.at(p) : bot);
  // 鉄骨の外階段：壁と屋根のかわりに鉄骨
  if (f.frame) {
    if (look && (f.sevenSteel || f.labSteel || f.oneSteel)) exteriorStair(m,g0,f,look,pushAutoDoor);
    else if (look && f.circleSteel) steelStair(m,g0,f.steelCut);
    else if (look) addFrame(m, f, ring, g0, bot, look);
    return;
  }
  const cIn = [c[0] * 0.86, c[1] * 0.86, c[2] * 0.86, c[3]]; // くり抜きの奥（奥の壁・天井）は少し暗く：外の壁と同じ向きでも、へこみが見えるように
  // 照明のある屋内のくり抜き（lit）：天井と奥の壁は外の光の陰にしない（上向きに近い向きで光を受ける＝明るく、むらなく。litNormal）
  const roof = buildingRoof(f);
  const hAt = roof.hAt;
  const pieces = roofPieces(f, ring);
  // 屋根の板の下の RC の屋根（roofSlab：板をならした面。建物の地面から m）。外の壁の上の端はこの面で、板の上までは暗いすき間。
  // 板のすき間の下・蹴上げの下の端もこの面。板のない建物は null
  const slab = roofSlab(f);
  // 段々の屋根（step）：段ごとの水平な多角形（pieces）と、段の境目の蹴上げ
  const stepped = roof.step > 0;
  const risers = stepped ? roofRisers(f, ring) : [];
  // 屋根の色：屋上の緑なら緑、木の床なら木の色。段々の屋根に屋上の緑なら、段ごとに植え込み（緑）か木の段（半分ほどが植え込み。
  // 段の高さで決まる）。低いところ（いちばん低い段から 2m まで）・いちばん高いところ・奥行きの浅い段（PLANT_DEPTH より浅い＝
  // 観客席）は木の段。奥行きは段の高さ ÷ 斜面の傾き（扇の段は要から離れるほど深い）
  const zLow = stepped ? Math.min(...roof.cuts.map((ct) => roof.level(ct.low))) : 0;
  const planted = (z) => f.roof === "green" && z > zLow + 2 && z < roof.H - 1e-6 && seeded(hashStr(`${f.id}:${Math.round(z * 100)}`))() < 0.5;
  const depthAt = (p) => {
    const d = 0.05;
    const g = Math.hypot(roof.hSmooth([p[0] + d, p[1]]) - roof.hSmooth([p[0] - d, p[1]]), roof.hSmooth([p[0], p[1] + d]) - roof.hSmooth([p[0], p[1] - d])) / (2 * d);
    return g > 1e-6 ? roof.step / g : Infinity;
  };
  // 上のほう（いちばん高いところの 8 割より上）は、植え込みが続かず箱がところどころ（PLANT_CHUNK m ごとに 4 割）
  const greenAt = (p, z) => (!stepped ? f.roof === "green" : planted(z) && depthAt(p) >= PLANT_DEPTH && (z < roof.H * 0.8 || seeded(hashStr(`${f.id}:${Math.round(z * 100)}:${Math.floor(p[0] / PLANT_CHUNK)}`))() < 0.4));
  const roofCol = (z, p = null) => (!look || !f.roof ? c : f.roof === "deck" ? look.deck : f.roof === "glass" ? look.glassRoof : f.roof === "solar" ? look.parapet : f.roof === "red" ? look.redRoof : !stepped || (p ? greenAt(p, z) : planted(z)) ? look.green : look.deck);
  // くり抜き：建物と重なるところ（inside）と、天井が屋根より上なら上まで抜ける（open）
  const carves = !clip ? [] : (f.carves || []).map((cv) => {
    const cr = cv.southNiche ? cv.coords.map(toXY) : reachOut(cv.coords.map(toXY), ring);
    let inside = [];
    try {
      inside = clip.intersection([closeRing(ring)], [closeRing(cr)]);
    } catch {
      inside = [];
    }
    if (!inside.length) return null;
    const sf = carveSurfaces(cr, cv);
    // 天井がどこでも屋根より上なら、上まで抜ける（屋根に穴をあける）
    const open = !sf.ceilAt || inside.flatMap((pg) => pg[0]).every((p) => sf.ceilAt(p) >= hAt(p) - ROOF_MIN);
    return { ...cv, ring: cr, inside, open, ...sf };
  }).filter(Boolean);
  const carveAt = (p) => carves.find((cv) => pointInRing(p[0], p[1], cv.ring)) || null;
  // 中の見える建物（look.pane）：ガラスの窓・ガラス戸のところは壁に穴をあける（ガラスは半透明で重ねる）。
  // 奥まった窓（recess。2026-11-15 西3号館）は中が見えなくても穴をあける（ガラスと枠は面の奥、口のまわりに見込みと窓台：addWindow）
  const recessed = (w) => w.recess > 0 && w.top2 == null && !w.round;
  const wallHoles = [];
  const sashMesh = m; // Raised frames and glass never need wall-hole clipping.
  if ((look?.pane || f.windows?.some(recessed)) && f.windows?.length) {
    const hosts = wallHosts(ring, carves);
    for (const w of f.windows) {
      if (!recessed(w) && (!look?.pane || !SEE_THROUGH_WIN.has(w.kind || "glass") || (w.top2 != null && w.kind !== "opening") || w.round)) continue;
      const q = w.coords.map(toXY);
      const h = hostOf(hosts, q);
      if (!h) continue;
      // 上の端が斜めの口（opening の top2）：1 点目で top・2 点目で top2。h.a に近いのが 1 点目かどうかで a・b の端の高さを決める
      let z1 = g0 + w.top, z1b = null;
      if (w.top2 != null) {
        const firstAtA = Math.hypot(q[0][0] - h.a[0], q[0][1] - h.a[1]) <= Math.hypot(q[1][0] - h.a[0], q[1][1] - h.a[1]);
        z1 = g0 + (firstAtA ? w.top : w.top2);
        z1b = g0 + (firstAtA ? w.top2 : w.top);
      }
      // アーチの窓（arch）：穴の上の端も弧（cutHoles が穴の幅を ARCH_SEG に分けて弧の高さをとる）
      wallHoles.push({ a: h.a, b: h.b, z0: g0 + w.bottom, z1, z1b, arch: w.arch > 0 && z1b == null ? w.arch : 0 });
    }
    m = holedMesh(m, wallHoles);
  }
  if (look?.wallBond) {
    const { repeatX, repeatZ, addFace } = look.wallBond;
    const ccw = ringArea(ring) > 0 ? 1 : -1;
    const lo = g0 + (f.base || -0.12), hi = g0 + f.height;
    let run = 0;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (length < 0.01) continue;
      const dx = (b[0] - a[0]) / length, dy = (b[1] - a[1]) / length;
      const n = [ccw * dy, -ccw * dx, 0];
      const wall = [[a, lo], [b, lo], [b, hi], [a, hi]];
      for (const part of cutHoles(wall, wallHoles) || [wall]) {
        // 壁の開口をタイルにも通す。目地の原点は切り分ける前の壁の角。
        const uv = part.map(([[x, y], z]) => [(run + (x - a[0]) * dx + (y - a[1]) * dy) / repeatX, (g0 - z) / repeatZ]);
        addFace(part.map(([[x, y], z]) => [[x + n[0] * 0.006, y + n[1] * 0.006], z]), n, uv);
      }
      run += length;
    }
  }
  // 屋根（上まで抜けたくり抜きのところは除く）。段々の屋根で植え込みになりうる段は、東西 PLANT_CHUNK m ごとに区切って、
  // 区切りごとに奥行きで植え込みか木の段か決める
  const openRings = carves.filter((cv) => cv.open).map((cv) => [closeRing(cv.ring)]);
  // 屋根の板があれば：斜めの屋根は BOARD_BASE_DROP 下げて暗く（板のあいだのすき間）、板は1枚ずつ厚さ BOARD_T の板
  const boardList = roof.boards.list;
  const terrace=look && boardList.length ? terraceRails(f,roof.boards,g0) : [];
  if (terrace.length) addTerraceRails(m,terrace,addBeam,look.member);
  if (boardList.length) {
    // RC の屋根（slab）があれば、板のすき間の下はその上の面（暗い色、上向き。くり抜きは除く）
    if (slab) addRoofSlabTop(m, f, groundAt, look ? look.riser : cIn);
    // 詳細モードの殻（detailShell）は、板の下の暗い面と蹴上げを描かない（北のほうでは床の近くまで下がり、建物の中に見える。中は屋根の下の天井）
    for (const { poly, fn } of f.detailShell || slab ? [] : pieces) {
      const l = Math.hypot(fn[0], fn[1], 1);
      let parts = [[poly]];
      if (openRings.length) {
        try {
          parts = clip.difference([closeRing(poly)], ...openRings);
        } catch {
          parts = [[poly]];
        }
      }
      for (const pg of parts) m.polygon(pg, (p) => g0 + Math.max(0, planeVal(fn, p) - BOARD_BASE_DROP), [-fn[0] / l, -fn[1] / l, 1 / l], look ? look.riser : cIn);
    }
    // 段の蹴上げ：板のふちのすぐ外（建物の中で、上まで抜けたくり抜きでないところ）の、いちばん高い下の面（下の板の上面か、板の下の暗い面）。
    // 外にもっと高い板がかぶっていれば null（そのふちは見えない）。建物の外・くり抜きの上は null（張り出しのまま）
    const baseAt = (p) => {
      const z = slab ? slab.at(p) : null;
      return Math.max(0, z != null ? z : roof.hSmooth(p) - BOARD_BASE_DROP);
    };
    // 線分 a→q のうち、建物の形の中にある範囲（[t0, t1] の並び）
    const insideSpans = (a, q) => {
      const ts = [0, 1];
      ring.forEach((r, i) => {
        const t = crossT(a, q, r, ring[(i + 1) % ring.length]);
        if (t != null) ts.push(t);
      });
      ts.sort((x, y) => x - y);
      const out = [];
      for (let k = 0; k + 1 < ts.length; k++) {
        const tm = (ts[k] + ts[k + 1]) / 2;
        if (ts[k + 1] - ts[k] > 1e-6 && pointInRing(a[0] + (q[0] - a[0]) * tm, a[1] + (q[1] - a[1]) * tm, ring)) out.push([ts[k], ts[k + 1]]);
      }
      return out;
    };
    const belowAt = (p, zTop, self) => {
      if (!pointInRing(p[0], p[1], ring) || carves.some((cv) => cv.open && pointInRing(p[0], p[1], cv.ring))) return null;
      let best = baseAt(p);
      for (const o of boardList) {
        if (o === self || p[0] < o.box[0] || p[0] > o.box[2] || p[1] < o.box[1] || p[1] > o.box[3] || !pointInRing(p[0], p[1], o.ring)) continue;
        const z = o.zAt(p);
        if (z > zTop + 0.01) return null;
        best = Math.max(best, z);
      }
      return best;
    };
    const shellCeil = f.detailShell ? roofCeilAt(f, groundAt) : null;
    // 中の見える殻（detailShell）は、建物の形の中は板ごとに上の面が見えるところだけ（高い板の下にもぐる部分は、屋根の下の天井より下に
    // 出るので描かない）で、下の面は描かない（下は RC の屋根と天井）。形の外（軒）は板の全部（下の面も）
    const shellVis = f.detailShell ? roofCeiling(f, groundAt).visByIndex : null;
    for (const [bi, b] of boardList.entries()) {
      const full = ringArea(b.ring) > 0 ? b.ring : b.ring.slice().reverse();
      const openDeck = !!look?.boardSurface && b.kind !== "green";
      const axes = openDeck ? terraceBoardAxes(full) : null;
      const lip = openDeck ? DECK_LIP : BOARD_T;
      const zt = (p) => g0 + b.zAt(p);
      let parts = [{ pg: [full], bottom: true }];
      if (shellVis || (openDeck && clip)) {
        let outside = [], courtEaves = [];
        try {
          outside = clip.difference([closeRing(full)], [closeRing(ring)], ...openRings)
            .map(pg => pg.map(openRing).filter(r => r.length >= 3)).filter(pg => pg.length);
          // The traced ends of the stepped boards continue past the courtyard wall.
          // Only their timber and steel project. The occupied floors and RC slab stop at the wall.
          if (openDeck) for (const cv of carves) {
            if (!cv.boardEaves || b.zAt(full[0]) <= cv.floorAt(full[0]) + DECK_LIP) continue;
            courtEaves.push(...clip.intersection([closeRing(full)], cv.inside)
              .map(pg => pg.map(openRing).filter(r => r.length >= 3)).filter(pg => pg.length));
          }
          if (openDeck && !shellVis && openRings.length) {
            parts = clip.difference([closeRing(full)], ...openRings).map(pg => ({ pg: pg.map(openRing), bottom: true }));
          }
        } catch {
          outside = [];
        }
        if (openDeck) for (const pg of [...outside, ...courtEaves]) addTerraceOutriggers(m, full, pg, axes, zt, look.dark, b.crossBeams);
        if (shellVis) parts = [
          ...(shellVis.get(bi) || []).map((pg) => ({ pg, bottom: false })),
          ...outside.map(pg => ({ pg, bottom: true })),
        ];
        for (const pg of courtEaves) parts.push({ pg, bottom: true });
      }
      const zb = (p) => zt(p) - lip;
      const top = !look ? c : b.kind === "green" ? look.green : look.deck;
      const side = openDeck ? top : [top[0] * 0.8, top[1] * 0.8, top[2] * 0.8, top[3]];
      const ln = Math.hypot(b.fn[0], b.fn[1], 1);
      const normal = [-b.fn[0] / ln, -b.fn[1] / ln, 1 / ln];
      const uv = openDeck ? p => [projectOn(p, axes[0]) / 3.6, projectOn(p, axes[1]) / 1.16] : null;
      const silverEdge=openDeck && look.boardEdge && b.top<=4.1;
      for (const { pg, bottom } of parts) {
        if (openDeck) look.boardSurface([pg], zt, normal, uv);
        else m.polygon(pg, zt, normal, top);
        if (bottom) m.polygon(pg, zb, [b.fn[0] / ln, b.fn[1] / ln, -1 / ln], openDeck ? mix(look.deck, look.eave, 0.48) : look ? look.eave : cIn);
        for (const r of pg) r.forEach((a, i) => {
          const q = r[(i + 1) % r.length];
          const L = Math.hypot(q[0] - a[0], q[1] - a[1]);
          if (L < 1e-6) return;
          const nrm = [(q[1] - a[1]) / L, -(q[0] - a[0]) / L, 0];
          // 板の小口：その先も同じ板（建物の形のふちで切った・高い板の下へもぐる切れ目）なら描かない
          const mo = [(a[0] + q[0]) / 2 + nrm[0] * 0.02, (a[1] + q[1]) / 2 + nrm[1] * 0.02];
          if (shellVis && pointInRing(mo[0], mo[1], full)) return;
          // 建物の形の中の小口は、RC の屋根の上の面より下を描かない（高い板のすき間の細い低い板が天井の下へ出ない）
          const zs = (p) => {
            const s = !bottom && slab ? slab.at(p) : null;
            return s != null ? Math.max(zb(p), g0 + s) : zb(p);
          };
          if (zs(a) < zt(a) - 0.005 || zs(q) < zt(q) - 0.005) {
            const edge=[[a,Math.min(zs(a),zt(a))],[q,Math.min(zs(q),zt(q))],[q,zt(q)],[a,zt(a)]];
            if(silverEdge)look.boardEdge(edge,nrm,uv,zt,bi);
            else m.quad(edge,nrm,side);
          }
          if (bottom && shellVis) return; // 軒（形の外）の小口の下に蹴上げはいらない
          // 蹴上げ：板の下から下の面まで、ふちに沿って 0.75m ごとに（となりどうしで下の面が同じなら 1 枚に）。段のあいだから下が透けないように。
          // 建物の形の中のところだけ（ふちの近くで外へ出ると、外の壁の角から板の色の柱のように見える）
          const n = Math.max(1, Math.ceil(L / 0.75));
          const inside = insideSpans(a, q);
          let run = null;
          const flush = () => {
            if (!run) return;
            for (const [s0, s1] of inside) {
              const t0 = Math.max(run.t0, s0);
              const t1 = Math.min(run.t1, s1);
              if (t1 - t0 < 1e-4) continue;
              const p0 = [a[0] + (q[0] - a[0]) * t0, a[1] + (q[1] - a[1]) * t0];
              const p1 = [a[0] + (q[0] - a[0]) * t1, a[1] + (q[1] - a[1]) * t1];
              // 中の見える殻（detailShell）は、屋根の下の天井（ふちの両側の高いほう）より上だけ：下は天井の段の面と梁
              let lo = g0 + run.z;
              if (shellCeil) {
                const pm = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
                const zc = Math.max(shellCeil([pm[0] + nrm[0] * 0.05, pm[1] + nrm[1] * 0.05]), shellCeil([pm[0] - nrm[0] * 0.05, pm[1] - nrm[1] * 0.05]));
                if (Number.isFinite(zc)) lo = Math.max(lo, zc);
              }
              if (zb(p0) <= lo + 0.005 && zb(p1) <= lo + 0.005) continue;
              const back = p => openDeck ? [p[0] - 0.12 * nrm[0], p[1] - 0.12 * nrm[1]] : p;
              const a0 = back(p0), a1 = back(p1);
              m.quad([[a0, lo], [a1, lo], [a1, Math.max(lo, zb(a1))], [a0, Math.max(lo, zb(a0))]], nrm,
                silverEdge ? [.095,.112,.147,1] : openDeck ? look.dark : side);
              if (openDeck && zb(p0) - lo > 0.055 && zb(p0) - lo < 0.7) {
                // Short steel feet in the shadow line below the nosing.
                for (let d = Math.ceil((t0 * L - 0.22) / 1.24) * 1.24 + 0.22; d < t1 * L - 0.025; d += 1.24) {
                  const foot = [a[0] + (q[0] - a[0]) * d / L - nrm[0] * 0.055, a[1] + (q[1] - a[1]) * d / L - nrm[1] * 0.055];
                  if (zb(foot) > lo + 0.02) addBeam(m, [foot, lo], [foot, zb(foot)], 0.046, silverEdge ? look.steelHi : look.steelLo);
                }
              }
            }
            run = null;
          };
          for (let k = 0; k < n; k++) {
            const t0 = k / n, t1 = (k + 1) / n;
            const mid = [a[0] + (q[0] - a[0]) * ((t0 + t1) / 2), a[1] + (q[1] - a[1]) * ((t0 + t1) / 2)];
            const zbm = b.zAt(mid) - lip;
            const z = belowAt([mid[0] + nrm[0] * 0.08, mid[1] + nrm[1] * 0.08], zbm, b);
            if (z == null || zbm - z < 0.02) { flush(); continue; }
            if (run && Math.abs(run.z - z) < 0.02) run.t1 = t1;
            else { flush(); run = { t0, t1, z }; }
          }
          flush();
        });
      }
    }
  }
  for (const { poly, fn } of boardList.length ? [] : pieces) {
    const l = Math.hypot(fn[0], fn[1], 1);
    const zf = (p) => g0 + fn[0] * p[0] + fn[1] * p[1] + fn[2];
    let parts = [[poly]];
    if (openRings.length) {
      try {
        parts = clip.difference([closeRing(poly)], ...openRings);
      } catch {
        parts = [[poly]];
      }
    }
    const nrm = [-fn[0] / l, -fn[1] / l, 1 / l];
    if (look && f.roof === "planter" && parts.length === 1 && parts[0].length === 1) {
      addPlanterTop(m, parts[0][0], zf(poly[0]), c, look, f.id);
      continue;
    }
    if (look?.deckSurface) {
      look.deckSurface(parts, zf, nrm);
      continue;
    }
    // ガラスの屋根：斜面の向き（傾きの向き）の縦の桟を、それに直角の向きに glassPitch m ごと
    if (look && f.roof === "glass" && Math.hypot(fn[0], fn[1]) > 1e-4) {
      const gl = Math.hypot(fn[0], fn[1]);
      const w = [-fn[1] / gl, fn[0] / gl];
      const ws = poly.map((p) => p[0] * w[0] + p[1] * w[1]);
      const pitchR = f.glassPitch || 1.5;
      for (let c0 = Math.ceil(Math.min(...ws) / pitchR) * pitchR; c0 < Math.max(...ws); c0 += pitchR) {
        const ts = [];
        poly.forEach((a, i) => {
          const b = poly[(i + 1) % poly.length];
          const wa = a[0] * w[0] + a[1] * w[1] - c0;
          const wb = b[0] * w[0] + b[1] * w[1] - c0;
          if ((wa < 0) !== (wb < 0)) {
            const t = wa / (wa - wb);
            ts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
          }
        });
        ts.sort((p, q) => p[0] * fn[0] + p[1] * fn[1] - (q[0] * fn[0] + q[1] * fn[1]));
        for (let k = 0; k + 1 < ts.length; k += 2) {
          const [p, q] = [ts[k], ts[k + 1]];
          const o = [w[0] * 0.03, w[1] * 0.03];
          const lift = (x) => zf(x) + 0.03;
          m.quad([[[p[0] - o[0], p[1] - o[1]], lift(p)], [[q[0] - o[0], q[1] - o[1]], lift(q)], [[q[0] + o[0], q[1] + o[1]], lift(q)], [[p[0] + o[0], p[1] + o[1]], lift(p)]], nrm, look.mullion);
        }
      }
    }
    for (const pg of parts) {
      if (!stepped || !look || !planted(fn[2]) || pg.length > 1) {
        m.polygon(pg, zf, nrm, roofCol(fn[2], stepped && look && planted(fn[2]) ? pg[0][0] : null));
        continue;
      }
      const r0 = pg[0][0][0] === pg[0][pg[0].length - 1][0] && pg[0][0][1] === pg[0][pg[0].length - 1][1] ? pg[0].slice(0, -1) : pg[0];
      const xs = r0.map((p) => p[0]);
      for (let x0 = Math.floor(Math.min(...xs) / PLANT_CHUNK) * PLANT_CHUNK; x0 < Math.max(...xs); x0 += PLANT_CHUNK) {
        const ch = clipHalf(clipHalf(r0, (p) => p[0] - x0), (p) => x0 + PLANT_CHUNK - p[0]);
        if (ch.length < 3 || Math.abs(ringArea(ch)) < 1e-4) continue;
        const cx = ch.reduce((a, p) => [a[0] + p[0] / ch.length, a[1] + p[1] / ch.length], [0, 0]);
        m.polygon([ch], zf, nrm, roofCol(fn[2], cx));
      }
    }
  }
  // 段々の屋根の蹴上げ（屋上が緑・木の床なら暗い色で、上の端に段の板の小口＝木の色の帯 0.1m。下から見ると明るい線が並ぶ）。
  // 上まで抜けたくり抜きの中は、くり抜きの床より上を描かない
  const opens = carves.filter((cv) => cv.open);
  const NOSE = 0.1;
  for (const { a, b, lo, hi, n } of risers) {
    const rc = look && f.roof ? look.riser : cIn;
    const nose = look && f.roof ? look.deck : null;
    const ks = [0, 1];
    for (const cv of opens) {
      cv.ring.forEach((cp, j) => {
        const t = crossT(a, b, cp, cv.ring[(j + 1) % cv.ring.length]);
        if (t != null) ks.push(t);
      });
    }
    ks.sort((x, y) => x - y);
    for (let k = 0; k + 1 < ks.length; k++) {
      if (ks[k + 1] - ks[k] < 1e-6) continue;
      const p = [a[0] + (b[0] - a[0]) * ks[k], a[1] + (b[1] - a[1]) * ks[k]];
      const q = [a[0] + (b[0] - a[0]) * ks[k + 1], a[1] + (b[1] - a[1]) * ks[k + 1]];
      const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const cv = opens.find((o) => pointInRing(mid[0], mid[1], o.ring));
      const top = cv ? Math.min(hi, Math.max(0, cv.floorAt(mid))) : hi;
      if (top - lo < 0.01) continue;
      const band = nose && top === hi && top - lo > NOSE * 2 ? NOSE : 0;
      m.quad([[p, g0 + lo], [q, g0 + lo], [q, g0 + top - band], [p, g0 + top - band]], [n[0], n[1], 0], rc);
      if (band) m.quad([[p, g0 + top - band], [q, g0 + top - band], [q, g0 + top], [p, g0 + top]], [n[0], n[1], 0], nose);
    }
  }
  // くり抜きの床は屋根より上にしない：屋根の面ごとに分けて、屋根のほうが低いところは屋根（段）の高さに張る。
  // 屋根の面は凸なら半平面で切り（ほとんどがそう）、凸でなければ polygon-clipping で
  const boxOf = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
  const pieceBox = carves.length ? pieces.map(({ poly }) => boxOf(poly)) : [];
  const convex = (r) => {
    let sg = 0;
    for (let i = 0; i < r.length; i++) {
      const [a, b, d] = [r[i], r[(i + 1) % r.length], r[(i + 2) % r.length]];
      const cr = (b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0]);
      if (Math.abs(cr) < 1e-9) continue;
      if (sg && Math.sign(cr) !== sg) return false;
      sg = Math.sign(cr);
    }
    return true;
  };
  const floorUnder = (outer, fl) => {
    const fb = boxOf(outer);
    const out = [];
    pieces.forEach(({ poly, fn }, i) => {
      const pb = pieceBox[i];
      if (pb[0] > fb[2] || pb[2] < fb[0] || pb[1] > fb[3] || pb[3] < fb[1]) return;
      let parts = [];
      if (convex(poly)) {
        const ccwP = ringArea(poly) > 0;
        let r = outer;
        for (let j = 0; j < poly.length && r.length >= 3; j++) {
          const a = poly[j];
          const b = poly[(j + 1) % poly.length];
          r = clipHalf(r, (p) => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * (ccwP ? 1 : -1));
        }
        if (r.length >= 3) parts = [r];
      } else {
        try {
          parts = clip.intersection([closeRing(outer)], [closeRing(poly)]).map((pg) => pg[0].slice(0, -1));
        } catch {
          parts = [];
        }
      }
      for (const r of parts) {
        const below = clipHalf(r, (p) => planeVal(fn, p) - planeVal(fl, p)); // 床のほうが低い
        const above = clipHalf(r, (p) => planeVal(fl, p) - planeVal(fn, p)); // 屋根のほうが低い
        if (below.length >= 3 && Math.abs(ringArea(below)) > 1e-4) out.push({ poly: below, fn: fl, col: look && f.roof ? look.deck : c }); // 屋上が緑・木の床なら、くり抜きの床も木
        if (above.length >= 3 && Math.abs(ringArea(above)) > 1e-4) out.push({ poly: above, fn, col: roofCol(fn[2], above.reduce((a, p) => [a[0] + p[0] / above.length, a[1] + p[1] / above.length], [0, 0])) });
      }
    });
    return out;
  };
  // くり抜きの床と天井（斜めなら、くり抜きの三角形ごとに）
  const nUp = (fn) => { const l = Math.hypot(fn[0], fn[1], 1); return [-fn[0] / l, -fn[1] / l, 1 / l]; };
  for (const cv of carves) {
    const parts = !cv.sloped ? cv.inside.map((pg) => ({ pg, fl: [0, 0, cv.floorAt()], ce: cv.ceilAt ? [0, 0, cv.ceilAt()] : null })) : cv.tris.flatMap((t) => {
      let r = [];
      try {
        r = clip.intersection(cv.inside, [closeRing(t.ring)]);
      } catch {
        r = [];
      }
      return r.map((pg) => ({ pg, fl: t.fl, ce: t.ce }));
    });
    for (const { pg, fl, ce } of parts) {
      if (pg[0].some((p) => planeVal(fl, p) > ROOF_MIN)) {
        const r0 = pg[0];
        const outer = r0.length > 1 && r0[0][0] === r0[r0.length - 1][0] && r0[0][1] === r0[r0.length - 1][1] ? r0.slice(0, -1) : r0;
        // 屋根の板のある建物は、屋根＝板（斜めの屋根は板の下の暗い面）なので、床をそのまま張る（暗い面の高さに下げない）
        const floors = boardList.length ? [{ poly: outer, fn: fl, col: look && f.roof ? look.deck : c }] : floorUnder(outer, fl);
        for (const { poly, fn, col } of floors) {
          const z = (p) => g0 + Math.max(0, planeVal(fn, p));
          if (cv.finish === "takiCourtDeck") {
            const [a,b]=cv.coords.slice(0,2).map(toXY);
            addCourtDeck(m,poly,z,nUp(fn),col,a,b,clip || polygonClipping);
          } else m.polygon([poly], z, nUp(fn), cv.glow ? SHOP_FLOOR : col);
          // 中の見える殻（look.pane）：床の下の面（下の階の天井。厚さ CARVE_SLAB）。2 階のテラスの床の下が 1 階から透けていた（目印 9・10、2026-11-09）
          if (look?.pane && !cv.glow) {
            const up = nUp(fn);
            m.polygon([poly], (p) => g0 + Math.max(0, planeVal(fn, p)) - CARVE_SLAB, [-up[0], -up[1], -up[2]], c);
          }
        }
      }
      if (!cv.open && ce) {
        const up = nUp(ce);
        m.polygon(pg, (p) => g0 + Math.max(planeVal(fl, p), Math.min(planeVal(ce, p), hAt(p))), cv.lit ? [0, 0, 1] : [-up[0], -up[1], -up[2]], cv.glow ? SHOP_LIGHT : cv.lit ? look?.inner || c : cIn);
      }
    }
  }
  // 外の壁の1区間（p〜q、屋根の高さ hp・hq）。ガラス張りなら、地面から glass m（屋根が低ければ屋根まで）をガラスにして、
  // 縦の桟とガラスの上の端の横の桟（と床の高さの横の桟 glassRows）を、壁の面から少し外に。縦の桟は辺ごとに等間隔：辺の始まりから
  // glassPitch m（辺の長さを割り切れる長さに直す）ごとで、区間の中のものだけ（edge：辺の長さ len と、区間の始まりの位置 s0）。
  // glassFrame "light" は細い明るい枠（アルミ）
  const glassTop = look && f.glass > 0 ? f.glass : 0;
  const pitch = f.glassPitch || 1.5;
  const lightFrame = f.glassFrame === "light";
  const mw = lightFrame ? 0.05 : 0.1; // 縦の桟の幅
  const mCol = look ? (lightFrame ? mix(look.frame, look.mullion, 0.35) : look.mullion) : null; // 明るい枠も、空を映すガラスの上の方で見分けがつくよう少し暗く
  // 建物の窓の自動ドア（kind autodoor）がある辺：辺の番号 → [{ s0, s1（辺の始まりからの m）, top（口の上の端。地面から m） }]。
  // ガラスの帯（wallSeg）はその口をあける
  const doorCuts = new Map();
  const floorPortal = w => w.libraryPortal || (w.frontPortal && w.kind === "opening");
  const cutsCurtain = w => w.kind === "autodoor" || floorPortal(w);
  if (look && (f.windows || []).some(cutsCurtain)) {
    const hostsD = wallHosts(ring, carves);
    for (const w of f.windows) {
      if (!cutsCurtain(w)) continue;
      const h = hostOf(hostsD, w.coords.map(toXY));
      if (!h) continue;
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length];
        const Le = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (Le < 1e-6) return;
        const ue = [(b[0] - a[0]) / Le, (b[1] - a[1]) / Le];
        const off = (pt) => Math.abs((pt[0] - a[0]) * ue[1] - (pt[1] - a[1]) * ue[0]);
        if (off(h.a) > 1e-3 || off(h.b) > 1e-3) return;
        const sa = (h.a[0] - a[0]) * ue[0] + (h.a[1] - a[1]) * ue[1];
        const sb = (h.b[0] - a[0]) * ue[0] + (h.b[1] - a[1]) * ue[1];
        if (Math.max(sa, sb) < 0 || Math.min(sa, sb) > Le) return;
        if (!doorCuts.has(i)) doorCuts.set(i, []);
        doorCuts.get(i).push({ s0: Math.min(sa, sb), s1: Math.max(sa, sb), top: w.top, bottom: floorPortal(w) ? w.bottom : null });
      });
    }
  }
  // 辺 edge.i の、区間の始まりから s m のところのガラスの上の端（glassTops。数は水平、[始点, 終点] は辺に沿って斜め。なければ glass）
  const edgeGlassTop = (edge, s) => {
    const v = edge && edge.i != null && f.glassTops ? f.glassTops[edge.i] : null;
    if (v == null) return glassTop;
    if (!Array.isArray(v)) return v;
    const t = Math.min(1, Math.max(0, (edge.s0 + s) / edge.len));
    return v[0] + (v[1] - v[0]) * t;
  };
  // 中の見える建物の殻（look.pane）は、白い壁の面を内向きにも描く（外向きの面は片面の段で中から見えないので、階の壁がないところ＝
  // 屋根の下の高い部屋・地下の階が建物の外へ続く部屋で、壁が中から透けていた。ユーザーの目印 9〜11）
  const solidQuad = (pts, n) => {
    m.quad(pts, n, f.libraryEast && look ? wallTile : c);
    if (look?.pane) m.quad([pts[1], pts[0], pts[3], pts[2]], [-n[0], -n[1], 0], c);
  };
  // IMG_1488：木目の踏板の鼻先の下に、白い金属板の蹴込みが一段分だけ見える。
  const fascia = f.deckFinish && look ? mix(look.soffitWhite, look.riser, 0.18) : null;
  // from（[p の下の端, q の下の端]。地面から m）：くり抜きの天井より上だけの壁（なければ壁の下の端から）
  const wallSeg = (p, q, hp, hq, n, glassy = true, edge = null, from = null) => {
    if(look && f.westEightGlass && edge?.i>=2 && edge.i<=12)return;
    const bp = from ? g0 + from[0] : bAt(p);
    const bq = from ? g0 + from[1] : bAt(q);
    if (!glassTop || !glassy) {
      if (f.material === "green") greenWall(m, p, q, bp, bq, g0 + hp, g0 + hq, n, c);
      else if (f.libraryEast && look) m.quad([[p,bp],[q,bq],[q,g0+hq],[p,g0+hp]],n,wallTile);
      else if (f.material === "glazed" && look) glazedWall(m, p, q, bp, bq, g0 + hp, g0 + hq, n, c, look.glazedGray);
      else if (fascia) {
        const zp = g0 + hp, zq = g0 + hq;
        const pl = Math.max(bp, zp - 0.125), ql = Math.max(bq, zq - 0.125);
        const pt = Math.max(pl, zp - 0.012), qt = Math.max(ql, zq - 0.012);
        if (pl > bp || ql > bq) solidQuad([[p,bp],[q,bq],[q,ql],[p,pl]], n);
        m.quad([[p,pl],[q,ql],[q,qt],[p,pt]], n, fascia);
        m.quad([[p,pt],[q,qt],[q,zq],[p,zp]], n, look.riser);
      }
      else solidQuad([[p, bp], [q, bq], [q, g0 + hq], [p, g0 + hp]], n);
      return;
    }
    // ガラスの下（glassBase m まで）はふつうの壁：その上からガラス
    const gb0 = f.glassBase || 0;
    if (gb0 > 0 && (bp < g0 + gb0 - 1e-3 || bq < g0 + gb0 - 1e-3)) {
      m.quad([[p, bp], [q, bq], [q, Math.max(bq, g0 + Math.min(gb0, hq))], [p, Math.max(bp, g0 + Math.min(gb0, hp))]], n, c);
      if (hp > gb0 + 1e-3 || hq > gb0 + 1e-3) wallSeg(p, q, hp, hq, n, glassy, edge, [Math.max(gb0, from ? from[0] : 0), Math.max(gb0, from ? from[1] : 0)]);
      return;
    }
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-3) return;
    const gp = Math.min(edgeGlassTop(edge, 0), hp);
    const gq = Math.min(edgeGlassTop(edge, L), hq);
    // ガラスの上の端が壁の下の端より下（この区間にガラスがない）：ふつうの壁
    if (gp <= bp - g0 + 0.02 && gq <= bq - g0 + 0.02) {
      solidQuad([[p, bp], [q, bq], [q, g0 + hq], [p, g0 + hp]], n);
      return;
    }
    const [lo, hi] = look.curtain || look.glass;
    const ux = (q[0] - p[0]) / L;
    const uy = (q[1] - p[1]) / L;
    const len = edge ? edge.len : L;
    const s0 = edge ? edge.s0 : 0;
    // 区間のつなぎ目（辺の途中）は 2cm 重ねる：となりの区間とガラスの上の高さがちがうと、つなぎ目に1画素のすき間が出る（色は高さだけで
    // 決まるので、重なっても見分けがつかない）
    const xa = s0 > 1e-6 ? 0.02 : 0;
    const xb = s0 + L < len - 1e-6 ? 0.02 : 0;
    const pg = [p[0] - ux * xa, p[1] - uy * xa];
    const qg = [q[0] + ux * xb, q[1] + uy * xb];
    const [lp, lq] = from ? [mix(lo, hi, Math.max(0, from[0]) / glassTop), mix(lo, hi, Math.max(0, from[1]) / glassTop)] : [lo, lo]; // 色は高さで決まる（となりの壁と続く）
    // この区間にかかる自動ドアの口（区間の上の t0〜t1、口の上の端の標高 zt）
    const cuts = edge && edge.i != null ? (doorCuts.get(edge.i) || []).map((d) => ({ t0: Math.max(0, d.s0 - s0), t1: Math.min(L, d.s1 - s0), zt: g0 + d.top, zb: d.bottom==null ? -Infinity : g0+d.bottom })).filter((d) => d.t1 - d.t0 > 0.05).sort((x, y) => x.t0 - y.t0) : [];
    const inCut = t => cuts.find(d => t > d.t0 - 0.03 && t < d.t1 + 0.03);
    // 中の見える建物（look.pane）のガラスは半透明で重ねる（中が見える）
    if (!cuts.length) (look.pane || m).quadColors([[pg, bp], [qg, bq], [qg, g0 + gq], [pg, g0 + gp]], n, [lp, lq, mix(lo, hi, gq / glassTop), mix(lo, hi, gp / glassTop)]);
    else {
      const P = (t) => [p[0] + ux * t, p[1] + uy * t];
      const bt = (t) => bp + ((bq - bp) * t) / L;
      const gt = (t) => g0 + gp + ((gq - gp) * t) / L;
      const cz = (z) => mix(lo, hi, Math.max(0, Math.min(1, (z - g0) / glassTop)));
      const piece = (t0, t1, z0a, z0b, c0a, c0b) => {
        if (t1 - t0 < 1e-3) return;
        const A = t0 <= 1e-6 ? pg : P(t0), B = t1 >= L - 1e-6 ? qg : P(t1);
        (look.pane || m).quadColors([[A, z0a], [B, z0b], [B, gt(t1)], [A, gt(t0)]], n, [c0a, c0b, cz(gt(t1)), cz(gt(t0))]);
      };
      let t = 0;
      for (const d of cuts) {
        if (d.t0 > t) piece(t, d.t0, bt(t), bt(d.t0), mix(lp, lq, t / L), mix(lp, lq, d.t0 / L));
        // An upper entrance interrupts only its own storey of glass.
        if (d.zb > Math.max(bt(d.t0),bt(d.t1))+.001) {
          const a=P(d.t0),b=P(d.t1),za=Math.min(gt(d.t0),d.zb),zb=Math.min(gt(d.t1),d.zb);
          (look.pane || m).quadColors([[a,bt(d.t0)],[b,bt(d.t1)],[b,zb],[a,za]],n,
            [cz(bt(d.t0)),cz(bt(d.t1)),cz(zb),cz(za)]);
        }
        if (d.zt < Math.min(gt(d.t0), gt(d.t1)) - 0.02) piece(d.t0, d.t1, d.zt, d.zt, cz(d.zt), cz(d.zt));
        t = Math.max(t, d.t1);
      }
      if (L > t) piece(t, L, bt(t), bq, mix(lp, lq, t / L), lq);
    }
    if (hp > gp + 1e-3 || hq > gq + 1e-3) solidQuad([[p, g0 + gp], [q, g0 + gq], [q, g0 + hq], [p, g0 + hp]], n);
    if(f.libraryFins && (edge?.i===0||edge?.i===2))return;
    const ox = n[0] * 0.03;
    const oy = n[1] * 0.03;
    const K = Math.max(1, Math.round(len / pitch));
    for (let j = 0; j <= K; j++) {
      const sv = (len * j) / K - s0;
      // 区間の終わりの桟は次の区間で（辺の終わりだけはここで）
      if (sv < -1e-6 || sv > L + 1e-6 || (sv > L - 1e-6 && s0 + L < len - 1e-6)) continue;
      const t = Math.min(1, Math.max(0, sv / L));
      const aperture = cuts.length && inCut(sv);
      if (aperture && aperture.zb === -Infinity) continue;
      const cx = p[0] + (q[0] - p[0]) * t + ox;
      const cy = p[1] + (q[1] - p[1]) * t + oy;
      const a = [cx - (ux * mw) / 2, cy - (uy * mw) / 2];
      const b = [cx + (ux * mw) / 2, cy + (uy * mw) / 2];
      const gt = g0 + gp + (gq - gp) * t;
      const gb = bp + (bq - bp) * t;
      if(aperture){
        if(aperture.zb>gb)m.quad([[a,gb],[b,gb],[b,Math.min(aperture.zb,gt)],[a,Math.min(aperture.zb,gt)]],n,mCol);
        if(aperture.zt<gt)m.quad([[a,Math.max(aperture.zt,gb)],[b,Math.max(aperture.zt,gb)],[b,gt],[a,gt]],n,mCol);
      }else m.quad([[a, gb], [b, gb], [b, gt], [a, gt]], n, mCol);
    }
    const pa = [p[0] + ox, p[1] + oy];
    const qa = [q[0] + ox, q[1] + oy];
    // 床の高さの横の桟（地下の階のガラスの、床の見えるところ）
    for (const r of f.glassRows || []) {
      if (r > Math.min(gp, gq) - 0.1 || (from && r < Math.max(from[0], from[1]) + 0.1)) continue;
      let spans = [[0, L]];
      for (const d of cuts) if (g0 + r < d.zt && g0 + r > d.zb) spans = spans.flatMap(([x0, x1]) => [[x0, Math.min(x1, d.t0)], [Math.max(x0, d.t1), x1]]).filter(([x0, x1]) => x1 - x0 > 1e-3);
      for (const [x0, x1] of spans) {
        const A = [p[0] + ux * x0 + ox, p[1] + uy * x0 + oy], B = [p[0] + ux * x1 + ox, p[1] + uy * x1 + oy];
        m.quad([[A, g0 + r - 0.08], [B, g0 + r - 0.08], [B, g0 + r + 0.08], [A, g0 + r + 0.08]], n, mCol);
      }
    }
    const hd = lightFrame ? 0.08 : 0.12;
    m.quad([[pa, g0 + gp - hd], [qa, g0 + gq - hd], [qa, g0 + gq], [pa, g0 + gp]], n, mCol);
  };
  // パネルの目地（joints：[横の間隔, 縦の間隔, 横の目地の基準の高さ]）：壁の面から JOINT_OFF 外の暗い細い帯。縦は辺ごとに等間隔
  // （辺の長さを割り切れる間隔に直す。角は除く。短い辺＝丸みの細かい辺には描かない）、横は基準の高さから縦の間隔ごと。窓は面から
  // WIN_OFF 外なので、窓のところは窓の奥に隠れる
  const jt = look && f.joints ? f.joints : null;
  const jointCol = jt ? [c[0] * 0.8, c[1] * 0.81, c[2] * 0.83, c[3]] : null;
  const jointSeg = (p, q, hp, hq, n, edge) => {
    // An adjoining room can straddle part of a shell edge (West 9
    // foyer and stage). Preserve the joint spacing on exposed returns.
    const gap=f.jointGap;
    if(gap && gap.edge===edge.i){
      const len=Math.hypot(q[0]-p[0],q[1]-p[1]);
      if(len<.001)return;
      const at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
      const height=t=>hp+(hq-hp)*t;
      for(const [a,b] of [[0,Math.min(1,(gap.from-edge.s0)/len)],[Math.max(0,(gap.to-edge.s0)/len),1]]){
        if(a<b)jointSeg(at(a),at(b),height(a),height(b),n,{len:edge.len,s0:edge.s0+a*len});
      }
      return;
    }
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-3) return;
    const ux = (q[0] - p[0]) / L;
    const uy = (q[1] - p[1]) / L;
    const o = [n[0] * JOINT_OFF, n[1] * JOINT_OFF];
    const at = (t) => [p[0] + (q[0] - p[0]) * t + o[0], p[1] + (q[1] - p[1]) * t + o[1]];
    // 壁の下の端（宙に浮いた建物は下の面。2026-11-15 西9号館：base の建物で目地が地面まで格子のように下りていた）
    const wbp = bAt(p);
    const wbq = bAt(q);
    if (edge.len >= jt[0]) {
      const K = Math.max(1, Math.round(edge.len / jt[0]));
      for (let j = 1; j < K; j++) {
        const sv = (edge.len * j) / K - edge.s0;
        if (sv < 0 || sv > L) continue;
        const t = sv / L;
        const cpt = at(t);
        const a = [cpt[0] - (ux * JOINT_W) / 2, cpt[1] - (uy * JOINT_W) / 2];
        const b = [cpt[0] + (ux * JOINT_W) / 2, cpt[1] + (uy * JOINT_W) / 2];
        const top = g0 + hp + (hq - hp) * t;
        const jb = Math.max(bot, wbp + (wbq - wbp) * t);
        if (top > jb) m.quad([[a, jb], [b, jb], [b, top], [a, top]], n, jointCol);
      }
    }
    const zb = jt[2] || 0;
    for (let z = zb + Math.ceil((0.1 - zb) / jt[1]) * jt[1]; z < Math.max(hp, hq) - 0.1; z += jt[1]) {
      if (g0 + z < Math.max(wbp, wbq) + 0.05) continue; // 壁の下の端より下（浮いた建物の下）には描かない
      // 壁の上の端（hp → hq）が目地より上のところだけ
      let t0 = 0;
      let t1 = 1;
      if (hp < z + 0.05) t0 = (z + 0.05 - hp) / (hq - hp);
      if (hq < z + 0.05) t1 = (z + 0.05 - hp) / (hq - hp);
      if (t1 - t0 < 1e-3) continue;
      const A = at(t0);
      const B = at(t1);
      m.quad([[A, g0 + z - JOINT_W / 2], [B, g0 + z - JOINT_W / 2], [B, g0 + z + JOINT_W / 2], [A, g0 + z + JOINT_W / 2]], n, jointCol);
    }
  };
  // タイルの目地（tiles：[段の高さ, タイルの長さ]。2026-11-17、西1号館の前の階段のベージュの二丁掛けのタイル）：壁の面から JOINT_OFF 外の
  // 細い暗い帯。横の目地は標高で段の高さごと（となりの建物とそろう）、縦の目地は段ごとに半分ずらす（れんが積み）。地面より下・壁の上の端より
  // 上には描かない。zbp・zbq・ztp・ztq は区間の両端の壁の下の端・上の端（標高）、x0 は区間の始まりの辺の上の位置（縦の目地をそろえる）
  const tl = look && f.tiles ? f.tiles : null;
  const tileCol = tl ? [c[0] * 0.72, c[1] * 0.72, c[2] * 0.74, c[3]] : null;
  const tileSeg = (p, q, zbp, zbq, ztp, ztq, n, x0) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-3) return;
    const ux = (q[0] - p[0]) / L;
    const uy = (q[1] - p[1]) / L;
    const at = (s) => [p[0] + ux * s + n[0] * JOINT_OFF, p[1] + uy * s + n[1] * JOINT_OFF];
    const gp = groundAt(toLngLat(p));
    const gq = groundAt(toLngLat(q));
    const hasG = Number.isFinite(gp) && Number.isFinite(gq);
    const lo = (s) => Math.max(zbp + ((zbq - zbp) * s) / L, hasG ? gp + ((gq - gp) * s) / L - 0.05 : -Infinity);
    const hi = (s) => ztp + ((ztq - ztp) * s) / L;
    // 一次式の不等式 f0 + k s ≥ 0 の組で [0, L] を切る
    const clipS = (cons) => {
      let s0 = 0;
      let s1 = L;
      for (const [f0, k] of cons) {
        if (Math.abs(k) < 1e-9) { if (f0 < 0) return null; } else if (k > 0) s0 = Math.max(s0, -f0 / k); else s1 = Math.min(s1, -f0 / k);
      }
      return s1 - s0 > 0.01 ? [s0, s1] : null;
    };
    const [ch, cl] = tl;
    const zmin = Math.min(lo(0), lo(L));
    const zmax = Math.max(hi(0), hi(L));
    for (let kz = Math.ceil(zmin / ch); kz * ch < zmax; kz++) {
      const z = kz * ch;
      const cons = [[z - zbp, -(zbq - zbp) / L], [ztp - z - 0.02, (ztq - ztp) / L]];
      if (hasG) cons.push([z - gp + 0.05, -(gq - gp) / L]);
      const span = clipS(cons);
      if (span) m.quad([[at(span[0]), z - TILE_JW / 2], [at(span[1]), z - TILE_JW / 2], [at(span[1]), z + TILE_JW / 2], [at(span[0]), z + TILE_JW / 2]], n, tileCol);
      // 縦の目地（この段 z〜z + ch のあいだ）。段ごとに半分ずらす
      const off = (((kz % 2) + 2) % 2) * cl * 0.5;
      for (let xs = Math.ceil((x0 - off) / cl) * cl + off; xs < x0 + L; xs += cl) {
        const s = xs - x0;
        if (s < 0.02 || s > L - 0.02) continue;
        const za = Math.max(z, lo(s));
        const zb = Math.min(z + ch, hi(s));
        if (zb - za < 0.02) continue;
        const A = at(s - TILE_JW / 2);
        const B = at(s + TILE_JW / 2);
        m.quad([[A, za], [B, za], [B, zb], [A, zb]], n, tileCol);
      }
    }
  };
  // 外の壁：ふちの辺を、屋根の分かれ目（分けた多角形の点が辺の上にあるところ。段々の屋根なら段の境目も）とくり抜きのふちで区切って。
  // 段々の屋根は区間ごとに上が平ら（区間のまん中の段の高さ）
  const ccw = ringArea(ring) > 0;
  const onEdge = [...pieces.flatMap(({ poly }) => poly), ...(soff ? soff.pieces.flatMap(({ poly }) => poly) : [])]; // 下の面（船底）の折れ目でも区切る
  const edgeBreaks = (a, b, extra) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    const ks = [0, 1, ...extra];
    for (const q of onEdge) {
      const k = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l2;
      if (k > 1e-6 && k < 1 - 1e-6 && Math.abs((q[0] - a[0]) * dy - (q[1] - a[1]) * dx) / Math.sqrt(l2) < 1e-4) ks.push(k);
    }
    for (const cv of carves) {
      cv.ring.forEach((cp, j) => {
        const t = crossT(a, b, cp, cv.ring[(j + 1) % cv.ring.length]);
        if (t != null) ks.push(t);
      });
    }
    // 屋根の板のふちと交わるところ（板ごとに壁の上の高さが変わる）
    for (const bd of boardList) {
      bd.ring.forEach((cp, j) => {
        const t = crossT(a, b, cp, bd.ring[(j + 1) % bd.ring.length]);
        if (t != null) ks.push(t);
      });
    }
    return ks.sort((x, y) => x - y);
  };
  const flatTops = stepped || boardList.length > 0; // 区間ごとに上が平ら（区間のまん中の高さ）
  // 中の見える建物の殻（look.under＝この建物の地下の階の形）：外が地下の階の区間は、壁を外の地面の 0.3m 下から（ふつうの壁は
  // いちばん低い地面の 1m 下まで下ろすので、建物の外へ広がる地下の階（広場の下の大階段など）の中に殻の壁が板のように立っていた）。
  // wallSeg の from（g0 からの m）
  const underFrom = (mid, n) => {
    if (!look?.under?.length) return null;
    // 宙に浮いた建物（base）の壁は下の面から（地面まで下ろさない。2026-11-16 本館：中庭5 の 3 階の外廊下・西のロッジアの屋根の板の壁が
    // 地下の階に面した側だけ掘った地面から立ち、通り抜けのアーチと第2食堂の柱のあいだをふさいでいた）
    if (soff) return null;
    const o = [mid[0] + n[0] * 0.3, mid[1] + n[1] * 0.3];
    if (!inBasement(look.under, o)) return null;
    const g = groundAt(toLngLat(o));
    return Number.isFinite(g) ? [g - 0.3 - g0, g - 0.3 - g0] : null;
  };
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    if (l2 < 1e-9) return;
    const l = Math.sqrt(l2);
    const n = ccw ? [dy / l, -dx / l, 0] : [-dy / l, dx / l, 0]; // 外向き
    const shared = look?.peer?.(a, b, n);
    // A glazed stair or light well may end partway along a roof edge.
    // Keep the whole roof. Return the wall above the adjoining passage
    // and divide just the glazed span into equal lights.
    const ret = f.shellReturns?.[i];
    const breaks = shared?.cuts || [];
    const baseCut = f.curtainBases?.[i];
    const split = ret ? [...breaks, ret.end] : breaks;
    const ks = edgeBreaks(a, b, baseCut ? [...split, baseCut[0], baseCut[1]] : split);
    for (let k = 0; k + 1 < ks.length; k++) {
      if (ks[k + 1] - ks[k] < 1e-6) continue;
      const p = [a[0] + dx * ks[k], a[1] + dy * ks[k]];
      const q = [a[0] + dx * ks[k + 1], a[1] + dy * ks[k + 1]];
      const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      // 区間のまん中でいちばん上の板が傾いていれば、壁の上はその板の面に沿って斜めに（平らにすると、長い区間で板より上に出る）
      const tb = boardList.length ? roof.boards.at(mid) : null;
      const tilt = tb && (tb.fn[0] !== 0 || tb.fn[1] !== 0) ? tb : null;
      let hp = tilt ? Math.max(0, tilt.zAt(p)) : flatTops ? hAt(mid) : hAt(p);
      // 建物の角の近く（1m 以内）で、区間のまん中の上に板がない（板の角が壁の線から少しずれた細いすき間）なら、少し内側の板の高さ
      // （壁がそこだけ板の下の面まで下がって、角にすき間があく）
      if (boardList.length && !tb && Math.min(Math.hypot(mid[0] - a[0], mid[1] - a[1]), Math.hypot(mid[0] - b[0], mid[1] - b[1])) < 1) {
        for (const d of [0.3, 0.6]) {
          const inner = [mid[0] - n[0] * d, mid[1] - n[1] * d];
          const ib = roof.boards.at(inner);
          if (ib) { hp = Math.max(hp, ib.zAt(inner)); break; }
        }
      }
      const hq = tilt ? Math.max(0, tilt.zAt(q)) : flatTops ? hp : hAt(q);
      if (hp <= ROOF_MIN && hq <= ROOF_MIN) continue;
      let uf = underFrom(mid, n);
      // となりの殻の中（同じ階の部品）：となりの屋根の高さまでは描かない（それより上だけ。全部かくれるなら描かない）
      const pz = shared?.topAt(mid);
      if (pz != null) {
        if (pz >= Math.max(hp, hq) - 0.01) continue;
        uf = [Math.max(pz, uf ? uf[0] : -Infinity), Math.max(pz, uf ? uf[1] : -Infinity)];
      }
      const cv = carveAt(mid);
      const past = ret && ks[k] >= ret.end - 1e-6;
      if (past) uf = [0,1].map(j => Math.max(ret.base, uf ? uf[j] : -Infinity));
      if (baseCut && ks[k]>=baseCut[0]-1e-6 && ks[k+1]<=baseCut[1]+1e-6)
        uf = [0,1].map(j => Math.max(baseCut[2], uf ? uf[j] : -Infinity));
      const edgeI = { len: ret && !past ? ret.end * l : l, s0: ks[k] * l, i };
      if (!cv) {
        // RC の屋根（slab）のある建物：壁の上の端は RC の屋根の上の面（区間の両端の高さ。板より上には出さない）。そこから板の上までは
        // 暗いすき間（板の下の陰。軒の色）。写真：白い壁の上の端はまっすぐな線で、その上に板の段が浮く
        const sp = slab ? slab.at(p) : null;
        const sq = slab ? slab.at(q) : null;
        const wp = sp != null && sq != null ? Math.min(hp, Math.max(0, sp)) : hp;
        const wq = sp != null && sq != null ? Math.min(hq, Math.max(0, sq)) : hq;
        if (wp > ROOF_MIN || wq > ROOF_MIN) wallSeg(p, q, wp, wq, n, !past && f.glassSides?.[i] !== false, edgeI, uf);
        else if (sp != null && sq != null && f.detailShell) {
          // 屋根の RC の面が地面より下：中の天井（RC の面の SLAB_T 下）の少し下から地面まで、白い壁の帯（両面）。下は地面の高さの床
          // （1 階の床・広場のふた）の厚さ 0.35m まで（その下は地下の階の吹き抜け。帯が垂れ下がって見えないように）
          const za = Math.max(g0 - 0.35, g0 + sp - 0.25), zb = Math.max(g0 - 0.35, g0 + sq - 0.25);
          if (za < g0 - 0.02 || zb < g0 - 0.02) solidQuad([[p, Math.min(za, g0)], [q, Math.min(zb, g0)], [q, g0], [p, g0]], n);
        }
        if (wp < hp - 0.005 || wq < hq - 0.005) {
          const overhang = look?.boardSurface && sp != null && sq != null && tb && tb.kind !== "green" &&
            pointInRing(mid[0] + n[0] * 0.38, mid[1] + n[1] * 0.38, tb.ring);
          if (overhang) {
            // The concrete roof already closes the room. The projecting deck
            // bears on short steel posts above it, visible from the plaza.
            const length = (ks[k + 1] - ks[k]) * l;
            const posts = Math.round(length / 1.45);
            for (let j = 0; j < posts; j++) {
              const t = (j + 0.5) / posts;
              const foot = [p[0] + (q[0] - p[0]) * t - n[0] * 0.09, p[1] + (q[1] - p[1]) * t - n[1] * 0.09];
              const z0 = g0 + Math.max(0, slab.at(foot) ?? wp), z1 = g0 + tb.zAt(foot) - DECK_LIP;
              if (z1 > z0) addBeam(m, [foot, z0], [foot, z1], 0.105, look.dark);
            }
          } else {
            m.quad([[p, g0 + wp], [q, g0 + wq], [q, g0 + hq], [p, g0 + hp]], n, look ? look.eave : cIn);
          }
        }
        if (jt && !(glassTop && (!f.glassSides || f.glassSides[i] !== false))) jointSeg(p, q, wp, wq, n, edgeI);
        if (tl) tileSeg(p, q, bAt(p), bAt(q), g0 + wp, g0 + wq, n, edgeI.s0);
        continue;
      }
      // くり抜きのところ：床より下と、天井より上だけ（床・天井が斜めでも続くよう 0.5m ごとに）
      const P = stepsAlong(p, q);
      const H = tilt ? P.map((x) => Math.max(0, tilt.zAt(x))) : flatTops ? P.map(() => hp) : P.map(hAt);
      const FL = P.map((x) => Math.max(0, cv.floorAt(x)));
      const CE = cv.open ? null : P.map((x) => cv.ceilAt(x));
      // 床のふち：屋根のほうが低ければ屋根の上。ただし屋根の板のある建物は床のまま（板のあいだの暗い面は床より低くてよい）
      const FB = FL.map((v, s) => (boardList.length ? v : Math.min(v, H[s])));
      // 床より下：ガラス張りの辺で、床の高さが辺に沿ってまっすぐ（平らか一様な傾き）なら、ほかの壁と同じガラス（窓の桟つき）を1枚で
      // （テラスの下の1階の窓が、となりの壁の窓と続く）
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const lin = FB.every((v, s) => Math.abs(v - (FB[0] + ((FB[FB.length - 1] - FB[0]) * Math.hypot(P[s][0] - p[0], P[s][1] - p[1])) / L)) < 0.01);
      const glassBelow = glassTop > 0 && lin && (!f.glassSides || f.glassSides[i] !== false) && Math.max(FB[0], FB[FB.length - 1]) > ROOF_MIN;
      // At the through deck the neighbouring roof already covers the
      // entire lower panel. Drawing its endpoints in reverse makes an
      // opaque wall across the opening even though the path is clear.
      const hiddenBelow=f.frontPassage && uf && uf[0]>=FB[0] && uf[1]>=FB[FB.length-1];
      if (glassBelow && !hiddenBelow) wallSeg(p, q, FB[0], FB[FB.length - 1], n, true, edgeI, uf);
      // 天井より上：同じく、ガラス張りの辺で天井が辺に沿ってまっすぐなら、ほかの壁と同じガラスを1枚で（吹きさらしの入口の上の格子とガラス）
      const CB = CE ? CE.map((v, s) => Math.max(FL[s], Math.min(v, H[s]))) : null;
      const linC = CB && CB.every((v, s) => Math.abs(v - (CB[0] + ((CB[CB.length - 1] - CB[0]) * Math.hypot(P[s][0] - p[0], P[s][1] - p[1])) / L)) < 0.01);
      const glassAbove = linC && glassTop > 0 && (!f.glassSides || f.glassSides[i] !== false) && Math.min(hp, hq) > Math.max(CB[0], CB[CB.length - 1]) + 0.05;
      if (glassAbove) wallSeg(p, q, hp, hq, n, true, edgeI, [CB[0], CB[CB.length - 1]]);
      // 中の見える殻（look.pane）では solidQuad で中から見た面も（2 階のテラスの下の西の壁が 1 階から透けて外が見えていた：2026-11-10 の目印 4）
      for (let s = 0; s + 1 < P.length; s++) {
        if (!glassBelow && (FL[s] > ROOF_MIN || FL[s + 1] > ROOF_MIN)) solidQuad([[P[s], uf ? g0 + uf[0] : bot], [P[s + 1], uf ? g0 + uf[1] : bot], [P[s + 1], g0 + FB[s + 1]], [P[s], g0 + FB[s]]], n);
        if (CE && !glassAbove) solidQuad([[P[s], g0 + CB[s]], [P[s + 1], g0 + CB[s + 1]], [P[s + 1], g0 + H[s + 1]], [P[s], g0 + H[s]]], n);
        // タイルの目地（天井より上の壁。2026-11-17、西1号館の前の階段の箱の下のえぐれの上）
        if (tl && CE && !glassAbove) tileSeg(P[s], P[s + 1], g0 + CB[s], g0 + CB[s + 1], g0 + H[s], g0 + H[s + 1], n, edgeI.s0 + Math.hypot(P[s][0] - p[0], P[s][1] - p[1]));
      }
      // 床のふちの手すり壁（外の壁の面から内へ。床に沿って。屋根のほうが低いところは屋根の上）
      if (cv.rail && FB.some((v) => v > ROOF_MIN)) {
        const inn = [-n[0] * RAIL_T, -n[1] * RAIL_T];
        const top = FB.map((v, s) => g0 + v + Math.min(RAIL_H, CE ? Math.max(0, CE[s] - v) : RAIL_H));
        m.prism(P, P.map((x) => [x[0] + inn[0], x[1] + inn[1]]), FB.map((v) => g0 + v), top, { top: c, side: c });
      }
    }
  });
  // 段々の屋根の軒：段の板を、段の向き（斜面の同じ高さの線の向き）に壁の外へ eave m 張り出す。先は段の向きに直角に切るので、
  // 段に斜めに交わる壁では段ごとに出がずれる（のこぎりの歯）。段が壁とほぼ平行なところ・平らなところは、ふつうの軒（壁に直角、
  // 頭がぶつからない 2.5m 以上だけ）。板は薄く（段の高さの 6 割、0.25m まで）、上と小口は段の色、下は軒の色
  if (boardList.length) {
    // 屋根の板があれば、張り出しは板そのもの（軒は出さない）
  } else if (look && f.eave > 0 && stepped) {
    const e = f.eave;
    const T = Math.min(0.25, roof.step * 0.6);
    const hs = roof.hSmooth;
    const along = (p) => {
      const d = 0.05;
      const gx = (hs([p[0] + d, p[1]]) - hs([p[0] - d, p[1]])) / (2 * d);
      const gy = (hs([p[0], p[1] + d]) - hs([p[0], p[1] - d])) / (2 * d);
      const g = Math.hypot(gx, gy);
      return g < 1e-3 ? null : [-gy / g, gx / g];
    };
    ring.forEach((a, i) => {
      if (f.eaveSides && f.eaveSides[i] === false) return;
      const b = ring[(i + 1) % ring.length];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = Math.hypot(dx, dy);
      if (l < 1e-6) return;
      const no = ccw ? [dy / l, -dx / l] : [-dy / l, dx / l];
      const ks = edgeBreaks(a, b);
      // 同じ段の区間をつなぐ（上まで抜けたくり抜きのところは出さない）
      const runs = [];
      for (let k = 0; k + 1 < ks.length; k++) {
        if (ks[k + 1] - ks[k] < 1e-6) continue;
        const p = [a[0] + dx * ks[k], a[1] + dy * ks[k]];
        const q = [a[0] + dx * ks[k + 1], a[1] + dy * ks[k + 1]];
        const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        const z = hAt(mid);
        const skip = z < 0.3 || !!carveAt(mid)?.open;
        const last = runs[runs.length - 1];
        if (last && !last.skip && !skip && Math.abs(last.z - z) < 1e-6) last.q = q;
        else runs.push({ p, q, z, skip });
      }
      for (const { p, q, z, skip } of runs) {
        if (skip) continue;
        const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        let u = along([mid[0] - no[0] * 0.1, mid[1] - no[1] * 0.1]);
        if (u && Math.abs(u[0] * no[0] + u[1] * no[1]) < 0.4) u = null;
        if (!u && z < 2.5) continue;
        if (u && u[0] * no[0] + u[1] * no[1] < 0) u = [-u[0], -u[1]];
        const d = u || no;
        const sp = p[0] * d[0] + p[1] * d[1];
        const sq = q[0] * d[0] + q[1] * d[1];
        const se = (u ? Math.max(sp, sq) : 0) + e;
        const P2 = u ? [p[0] + d[0] * (se - sp), p[1] + d[1] * (se - sp)] : [p[0] + d[0] * e, p[1] + d[1] * e];
        const Q2 = u ? [q[0] + d[0] * (se - sq), q[1] + d[1] * (se - sq)] : [q[0] + d[0] * e, q[1] + d[1] * e];
        const zt = g0 + z;
        const zb = zt - T;
        const top = roofCol(z, [mid[0] - no[0] * 0.3, mid[1] - no[1] * 0.3]);
        m.quad([[p, zt], [q, zt], [Q2, zt], [P2, zt]], [0, 0, 1], top);
        m.quad([[p, zb], [q, zb], [Q2, zb], [P2, zb]], [0, 0, -1], look.eave);
        m.quad([[P2, zb], [Q2, zb], [Q2, zt], [P2, zt]], [d[0], d[1], 0], top);
        // 両わきの小口（となりの段と高さがちがうので見える）
        for (const [s, t, o] of [[p, P2, q], [q, Q2, p]]) {
          const sx = t[0] - s[0];
          const sy = t[1] - s[1];
          const sl = Math.hypot(sx, sy);
          if (sl < 1e-6) continue;
          const sn = (o[0] - s[0]) * -sy + (o[1] - s[1]) * sx > 0 ? [sy / sl, -sx / sl] : [-sy / sl, sx / sl];
          m.quad([[s, zb], [t, zb], [t, zt], [s, zt]], [sn[0], sn[1], 0], top);
        }
      }
    });
  } else if (look && f.eave > 0) {
    // 軒：屋根のふちから外へ eave m、厚さ 0.3m の板（屋根の高さが 1m より低い辺には出さない）。角は留め継ぎ
    const O = offsetLine([ring[ring.length - 1], ...ring, ring[0], ring[1]], ccw ? -f.eave : f.eave).slice(1, -1);
    const T = Math.min(0.6, 0.15 + f.eave * 0.18); // 大きく張り出す軒ほど厚く
    ring.forEach((a, i) => {
      if (f.eaveSides && f.eaveSides[i] === false) return;
      const j = (i + 1) % ring.length;
      const b = ring[j];
      const ha = Math.max(0, hAt(a));
      const hb = Math.max(0, hAt(b));
      if (Math.max(ha, hb) < 1) return;
      const oa = O[i];
      const ob = O[i + 1];
      const za = g0 + ha;
      const zb = g0 + hb;
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const no = ccw ? [dy / l, -dx / l, 0] : [-dy / l, dx / l, 0];
      m.quad([[a, za], [b, zb], [ob, zb], [oa, za]], null, look.eave);
      m.quad([[a, za - T], [b, zb - T], [ob, zb - T], [oa, za - T]], [0, 0, -1], look.eave);
      m.quad([[oa, za - T], [ob, zb - T], [ob, zb], [oa, za]], no, look.eave);
    });
  }
  // 屋上の緑：草の塊を散らす（くり抜きのところ・屋根の低いところは除く。段々の屋根なら植え込みの段だけに、小さめに）。
  // 屋根の板があれば、植え込みの板の上に
  if (look && look.staticPlanting !== false && boardList.length) {
    const rnd = seeded(hashStr(`${f.id}:boards`));
    // 中の見える殻（detailShell）：草の塊のまわりに天井の高いところ（高い板の下）があれば置かない（塊の下が天井から下に出る）
    const shellC = f.detailShell ? roofCeiling(f, groundAt) : null;
    for (const b of boardList) {
      if (b.kind !== "green") continue;
      const [x0, y0, x1, y1] = b.box;
      const want = Math.min(10, Math.max(1, Math.round(Math.abs(ringArea(b.ring)) / 1.2)));
      let placed = 0;
      for (let k = 0; k < want * 6 && placed < want; k++) {
        const p = [x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)];
        if (!pointInRing(p[0], p[1], b.ring)) continue;
        const r = 0.25 + rnd() * 0.3;
        const s = 0.8 + rnd() * 0.35;
        const col = [look.green[0] * s, look.green[1] * (s + 0.05), look.green[2] * s * 0.9, look.green[3]];
        const rz = r * (0.5 + rnd() * 0.5);
        const zc = g0 + b.zAt(p);
        if (shellC && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([dx, dy]) => {
          const z = shellC.at([p[0] + dx, p[1] + dy]);
          return Number.isFinite(z) && z > zc - rz - 0.02;
        })) continue;
        addBlob(m, [p[0], p[1], zc], [r, r, rz], col, rnd, { sphere: ICO0, lump: 0.25 });
        placed++;
      }
    }
  } else if (look && !boardList.length && f.roof === "green" && !f.libraryEast) {
    const rnd = seeded(hashStr(`${f.id}:roof`));
    const xs = ring.map((p) => p[0]);
    const ys = ring.map((p) => p[1]);
    const x0 = Math.min(...xs);
    const y0 = Math.min(...ys);
    const W = Math.max(...xs) - x0;
    const H = Math.max(...ys) - y0;
    const want = stepped ? Math.min(260, Math.max(6, Math.round(Math.abs(ringArea(ring)) / 6))) : Math.min(180, Math.max(6, Math.round(Math.abs(ringArea(ring)) / 9)));
    let placed = 0;
    for (let k = 0; k < want * 6 && placed < want; k++) {
      const p = [x0 + rnd() * W, y0 + rnd() * H];
      if (!pointInRing(p[0], p[1], ring) || carveAt(p)) continue;
      const h = hAt(p);
      if (h < 0.3 || (stepped && !greenAt(p, h))) continue;
      const r = stepped ? 0.3 + rnd() * 0.35 : 0.45 + rnd() * 0.6;
      const s = 0.8 + rnd() * 0.35;
      const col = [look.green[0] * s, look.green[1] * (s + 0.05), look.green[2] * s * 0.9, look.green[3]];
      addBlob(m, [p[0], p[1], g0 + h], [r, r, r * (0.5 + rnd() * 0.5)], col, rnd, { sphere: ICO0, lump: 0.25 });
      placed++;
    }
  }
  // くり抜きの奥の壁：くり抜きのふちのうち建物の中のところ。床から天井（上まで抜けていれば屋根）まで、くり抜きの側を向く
  // 蔵前会館の通路には2階のガラス面と自動ドアがある。
  // くり抜き側の既定壁を重ねるとドアを開けても壁が残る。
  for (const cv of f.frontPassage && f.detailShell ? [] : carves) {
    const cccw = ringArea(cv.ring) > 0;
    cv.ring.forEach((a, j) => {
      const b = cv.ring[(j + 1) % cv.ring.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 1e-6) return;
      const ks = [0, 1];
      ring.forEach((rp, i) => {
        const t = crossT(a, b, rp, ring[(i + 1) % ring.length]);
        if (t != null) ks.push(t);
      });
      ks.sort((x, y) => x - y);
      const ux = (b[0] - a[0]) / len;
      const uy = (b[1] - a[1]) / len;
      const nin = cccw ? [-uy, ux, 0] : [uy, -ux, 0]; // くり抜きの中へ
      const zb = (p) => g0 + Math.max(0, cv.floorAt(p));
      const rear = (j+1)%cv.ring.length === cv.plasterCorner, side = j === cv.plasterCorner;
      // 上の端：屋根の高さ hr（段々の屋根なら区間のまん中の段）と、天井の低いほう
      const zt = (p, hr = hAt(p)) => {
        const top = cv.boardEaves ? Math.min(hr, slab?.at(p) ?? hr) : hr;
        return g0 + Math.max(cv.floorAt(p), cv.open ? top : Math.min(cv.ceilAt(p), top));
      };
      // 段々の屋根は段の境目（蹴上げと交わるところ）でも区切る
      const rcross = stepped ? risers.map((r) => crossT(a, b, r.a, r.b)).filter((t) => t != null).map((t) => t * len) : [];
      for (let k = 0; k + 1 < ks.length; k++) {
        const s0 = ks[k] * len;
        const s1 = ks[k + 1] * len;
        if (s1 - s0 < 1e-6) continue;
        const mid = [a[0] + (ux * (s0 + s1)) / 2, a[1] + (uy * (s0 + s1)) / 2];
        if (!pointInRing(mid[0], mid[1], ring) || carves.some((o) => o !== cv && pointInRing(mid[0], mid[1], o.ring))) continue;
        // 斜めの屋根・床・天井に合わせて 0.5m ごとに
        const steps = Math.max(1, Math.ceil((s1 - s0) / 0.5));
        const S = [...Array.from({ length: steps + 1 }, (_, q) => s0 + ((s1 - s0) * q) / steps), ...rcross.filter((s) => s > s0 + 1e-6 && s < s1 - 1e-6)].sort((x, y) => x - y);
        for (let q = 0; q + 1 < S.length; q++) {
          const sa = S[q];
          const sb = S[q + 1];
          if (sb - sa < 1e-6) continue;
          const pa = [a[0] + ux * sa, a[1] + uy * sa];
          const pb = [a[0] + ux * sb, a[1] + uy * sb];
          const hr = stepped ? hAt([(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2]) : undefined;
          const ba = zb(pa);
          const bb = zb(pb);
          const ta = zt(pa, hr);
          const tb = zt(pb, hr);
          if (ta - ba < ROOF_MIN && tb - bb < ROOF_MIN) continue;
          const front = [[pa,ba],[pb,bb],[pb,tb],[pa,ta]];
          if(f.libraryEast && look) m.quad(front,nin,jambTile);
          else if (rear || side) {
            for (const panel of cutHoles(front,wallHoles) || [front]) m.quad(panel,nin,look?.soffitWhite || c);
          } else m.quad(front, cv.lit ? litNormal(nin) : nin, cv.glow ? SHOP_LIGHT : cv.lit ? look?.inner || c : cv.boardEaves ? c : cIn);
          // 中の見える殻（look.pane）：建物の中から見た面（くり抜きの壁の裏。2 階のテラスの壁が中から透けていた：目印 9・10、2026-11-09）。
          // 床の下の面（CARVE_SLAB 下）までのばして、床の板の小口もふさぐ
          if (look?.pane && !cv.glow) {
            const da = Math.min(CARVE_SLAB, ba - g0), db = Math.min(CARVE_SLAB, bb - g0);
            m.quad([[pb, bb - db], [pa, ba - da], [pa, ta], [pb, tb]], [-nin[0], -nin[1], 0], c);
          }
        }
      }
    });
  }
  // 壁の文字（ステンレスの切り文字）
  if (look && f.letters) {
    const hosts = wallHosts(ring, carves);
    for (const l of f.letters) {
      // 行は与えた 2 点を結ぶ線（1 点目が左端）。少し折れた壁にまたがってもよいよう、壁（いちばん近い辺）からは外向きだけを使う。
      // front（建物の中の看板など）は壁を見ず、2 点が左端・右端に読める側（線の向きの右手）へ向ける
      const q = l.coords.map(toXY);
      const h = hostOf(hosts, q, false);
      if (!h) continue;
      const L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
      const u = [(q[1][0] - q[0][0]) / L, (q[1][1] - q[0][1]) / L];
      const n = l.front || u[1] * h.n[0] - u[0] * h.n[1] >= 0 ? [u[1], -u[0]] : [-u[1], u[0]];
      const ink = l.color === "red" ? look.redPanel : l.color === "dark" ? look.dark : l.color === "white" ? look.door : look.letter;
      addLetters(m, l, { a: q[0], b: q[1], u, n, L }, g0, ink);
    }
  }
  // 格子のスクリーン：外向きは、線の向きに直角で壁（いちばん近い辺）の外向きに近いほう
  if (look && f.trellis) {
    const hosts = wallHosts(ring, carves);
    for (const tr of f.trellis) {
      const q = tr.coords.map(toXY);
      const h = hostOf(hosts, q, false);
      if (!h) continue;
      const L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
      const u = [(q[1][0] - q[0][0]) / L, (q[1][1] - q[0][1]) / L];
      addTrellis(m, tr, q, u[1] * h.n[0] - u[0] * h.n[1] >= 0 ? [u[1], -u[0]] : [-u[1], u[0]], g0, look);
    }
  }
  // 窓・扉と小さなひさし（壁の面に貼る）
  if (look && (f.windows || f.canopies)) {
    const hosts = wallHosts(ring, carves);
    for (const w of f.windows || []) {
      if(f.libraryEast) {
        serviceDoor(m,g0);
        continue;
      }
      const q = w.coords.map(toXY);
      const h = hostOf(hosts, q, !w.honSpan);
      if (!h) continue;
      if (w.top2 == null) {
        const frameLook = w.honSash ? honkanGlass(look,w) : westWindowLook(f.id,w,look);
        (w.round ? addRoundWindow : addWindow)(sashMesh, w, h, g0, w.recess > 0 && !w.round ? { ...frameLook, wallC: c } : frameLook);
        continue;
      }
      // 斜めの上の端：1 点目で top・2 点目で top2。壁の向き（a → b）が点の順と逆なら入れかえる。口だけ（opening）は描かない
      if (w.kind === "opening") continue;
      const fwd = (q[1][0] - q[0][0]) * h.u[0] + (q[1][1] - q[0][1]) * h.u[1] >= 0;
      addSlantWindow(m, fwd ? w : { ...w, top: w.top2, top2: w.top }, h, g0, look);
    }
    // 建物の出っ張った角（形の点）か
    const ccwR = ringArea(ring) > 0;
    const convexAt = (P) => ring.some((v, i) => {
      if (Math.hypot(v[0] - P[0], v[1] - P[1]) > 1e-3) return false;
      const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length];
      const cr = (v[0] - a[0]) * (b[1] - v[1]) - (v[1] - a[1]) * (b[0] - v[0]);
      return cr > 0 === ccwR;
    });
    for (const cn of f.canopies || []) {
      if(cn.terraceHood){terraceHood(m,g0,cn);continue;}
      const h = hostOf(hosts, cn.coords.map(toXY));
      if (!h) continue;
      // 出っ張った角まで届くひさしは、角の先へ出（depth）だけ延ばす（となりの辺のひさしと角で重なって、すき間が出ない）
      const A = convexAt(h.a) ? [h.a[0] - h.u[0] * cn.depth, h.a[1] - h.u[1] * cn.depth] : h.a;
      const B = convexAt(h.b) ? [h.b[0] + h.u[0] * cn.depth, h.b[1] + h.u[1] * cn.depth] : h.b;
      const line = [A, B].map((p) => [p[0] + h.n[0] * 0.01, p[1] + h.n[1] * 0.01]);
      const z1 = g0 + cn.z;
      m.prism(line, line.map((p) => [p[0] + h.n[0] * cn.depth, p[1] + h.n[1] * cn.depth]), [z1 - cn.thickness, z1 - cn.thickness], [z1, z1], { top: look.canopyTop, side: look.canopy, bottom: look.canopy }, { bottom: true });
    }
  }
  // 筒（屋根の高さに横たわる丸い胴）。上の面は屋根と同じ色
  if (look) for (const v of f.vaults || []) addVault(m, v, g0, { ...look, vaultTop: c, vaultEnd: c });
  // 宙に浮いた建物の下の面（船底の形なら面ごと。下向き）。光が当たらないので暗く（soffit "wood" は木の色）。パネルの目地（soffitJoints）は面のすぐ下の細い帯
  if (soff) {
    const sc = f.soffit === "wood" && look ? look.soffitWood : f.soffit === "white" && look ? look.soffitWhite : [c[0] * 0.68, c[1] * 0.69, c[2] * 0.71, c[3]];
    const jc = [sc[0] * 0.6, sc[1] * 0.6, sc[2] * 0.6, sc[3]];
    // 穴（look.soffitTop：中の見える浮いた建物の階段の吹き抜け・エレベーター）は下の面にもあける。目地の帯も穴の中は描かない
    const sHoles = (look?.soffitTop || []).filter((h) => h.length >= 3);
    const inSHole = (p) => sHoles.some((h) => pointInRing(p[0], p[1], h));
    for (const { poly, fn, i } of soff.pieces) {
      const l = Math.hypot(fn[0], fn[1], 1);
      const nd = [fn[0] / l, fn[1] / l, -1 / l];
      // The rectangular void over the 70th Anniversary Hall is wholly
      // inside this single soffit. Its upper roof remains uncut.
      const downParts = f.hallOpening && soff.pieces.length===1 ? [[poly,f.hallOpening]]
        : sHoles.length && clip ? clip.difference([[...poly, poly[0]]], ...sHoles.map((h) => [[...h, h[0]]])) : [[poly]];
      const underside = (p) => g0 + fn[0] * p[0] + fn[1] * p[1] + fn[2];
      if (look?.soffitSurface) look.soffitSurface(downParts, underside, nd);
      else for (const pg of downParts) m.polygon(pg, underside, nd, f.libraryKeel?platePaint:sc);
      if (!look || !f.soffitJoints || f.libraryKeel) continue;
      const a = ring[i ?? 0];
      const b = ring[((i ?? 0) + 1) % ring.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 1e-6) continue;
      const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      const nin = ccw ? [-u[1], u[0]] : [u[1], -u[0]]; // 辺から中へ
      const [along, across] = f.soffitJoints;
      const zAt = (p) => g0 + fn[0] * p[0] + fn[1] * p[1] + fn[2] - 0.012;
      const band = (p0, d) => {
        const r = clipLineConvex(poly, p0, d);
        if (!r) return;
        const [A0, B0] = r.map((t) => [p0[0] + d[0] * t, p0[1] + d[1] * t]);
        const w = [-d[1] * 0.025, d[0] * 0.025];
        const kj = sHoles.length ? Math.max(1, Math.ceil(Math.hypot(B0[0] - A0[0], B0[1] - A0[1]) / 0.25)) : 1;
        for (let j = 0; j < kj; j++) {
          const A = [A0[0] + ((B0[0] - A0[0]) * j) / kj, A0[1] + ((B0[1] - A0[1]) * j) / kj];
          const B = [A0[0] + ((B0[0] - A0[0]) * (j + 1)) / kj, A0[1] + ((B0[1] - A0[1]) * (j + 1)) / kj];
          if (kj > 1 && inSHole([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2])) continue;
          m.quad([A, B, B, A].map((q, k) => { const s = k < 2 ? 1 : -1; const xy = [q[0] + w[0] * s, q[1] + w[1] * s]; return [xy, zAt(xy)]; }), nd, jc);
        }
      };
      // 辺に平行（中へ across m ごと）と、辺に直角（辺に沿って along m ごと）
      for (let k = 1; k * across < 60; k++) band([a[0] + nin[0] * k * across, a[1] + nin[1] * k * across], u);
      for (let k = 1; k * along < L; k++) band([a[0] + u[0] * k * along, a[1] + u[1] * k * along], nin);
    }
    // 中の見える浮いた建物（detailShell。look.soffitTop＝穴の形の並び）：下の面の中側（上向き）も。ないと外から 2 階の高さでガラス越しに見たとき
    // 箱の底が抜けて、下のロビーの扉の枠・白い箱・白い V の脚が箱の中へ突き抜けて見えた（附属図書館の学習棟。2026-11-14 ユーザー「部品が突き抜けすぎ」）。
    // 穴は下の面と同じ（sHoles：船底の下の階の天井の穴と、base より上のいちばん低い階の床の穴）
    if (look && look.soffitTop) {
      for (const { poly, fn } of soff.pieces) {
        const l = Math.hypot(fn[0], fn[1], 1);
        const nu = [-fn[0] / l, -fn[1] / l, 1 / l];
        const parts = sHoles.length && clip ? clip.difference([[...poly, poly[0]]], ...sHoles.map((h) => [[...h, h[0]]])) : [[poly]];
        for (const pg of parts) m.polygon(pg, (p) => g0 + fn[0] * p[0] + fn[1] * p[1] + fn[2] + 0.01, nu, sc);
      }
    }
  }
  // 太陽光パネルの屋根：平らな屋根の上、ふちから SOLAR_EDGE 内側にパネル（行ごとの細い目地つき）。ふちは笠木の色（roofCol）
  if (look && f.roof === "solar" && !roof.cuts.length) {
    const inner = offsetRingBy(ccw ? ring : ring.slice().reverse(), ring.map(() => -SOLAR_EDGE));
    if (inner.length >= 3 && ringArea(inner) * ringArea(ccw ? ring : ring.slice().reverse()) > 0) {
      const zt = g0 + roof.H + 0.06;
      m.polygon([inner], zt, [0, 0, 1], look.solar);
      // 目地：いちばん長い辺の向きに SOLAR_ROW m ごと
      let best = 0;
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length];
        const bb = ring[(best + 1) % ring.length];
        if (Math.hypot(b[0] - a[0], b[1] - a[1]) > Math.hypot(bb[0] - ring[best][0], bb[1] - ring[best][1])) best = i;
      });
      const A = ring[best];
      const B = ring[(best + 1) % ring.length];
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
      const joints=(axis,pitch,width,z)=>{
        const distance=p=>(p[0]-A[0])*axis[0]+(p[1]-A[1])*axis[1];
        const ss=inner.map(distance);
        for(let sv=Math.ceil(Math.min(...ss)/pitch)*pitch;sv<Math.max(...ss);sv+=pitch){
          const band=clipHalf(clipHalf(inner,p=>distance(p)-sv+width*.5),p=>sv+width*.5-distance(p));
          if(band.length>=3) m.polygon([band],z,[0,0,1],look.solarLine);
        }
      };
      joints(u,SOLAR_ROW,f.glassFrit?.046:.08,zt+.010);
      if (f.glassFrit) joints([-u[1],u[0]],1.04,.036,zt+.014);
    }
  }
  // 縦のルーバー（fins）：壁ぞいの両端のあいだに pitch ごと、壁の下の端（浮いた建物は下の面）から屋根の高さまで。南を向く面は太陽光パネル
  if(look && f.libraryFins)wingOutside(m,g0,look);
  else if (look && f.fins) {
    const hosts = wallHosts(ring, []);
    for (const fr of f.fins) {
      const h = hostOf(hosts, fr.coords.map(toXY));
      if (!h) continue;
      const K = Math.max(1, Math.round(h.L / fr.pitch));
      for (let j = 0; j <= K; j++) {
        const sv = (h.L * j) / K;
        const c0 = [h.a[0] + h.u[0] * sv, h.a[1] + h.u[1] * sv];
        const P0 = [c0[0] - h.u[0] * fr.width / 2, c0[1] - h.u[1] * fr.width / 2];
        const P1 = [c0[0] + h.u[0] * fr.width / 2, c0[1] + h.u[1] * fr.width / 2];
        const out0 = [P0[0] + h.n[0] * fr.depth, P0[1] + h.n[1] * fr.depth];
        const out1 = [P1[0] + h.n[0] * fr.depth, P1[1] + h.n[1] * fr.depth];
        const zb = bAt(c0) + 0.02;
        const zt = g0 + hAt(c0);
        // 両わきの面：u の向き（+）と逆（−）。南（y が小さい）を向くほうがパネル
        const south = (sg) => -h.u[1] * sg > 0;
        const side = (p0,op,sg) => {
          const n = [h.u[0]*sg,h.u[1]*sg,0];
          const panel = south(sg), cassette = panel && f.glassFrit && zt-zb>1;
          m.quad([[p0,zb], [op,zb], [op,zt], [p0,zt]],n,panel && !cassette ? look.solar : look.fin);
          if (!cassette) return;
          // PV cells sit inside the folded aluminium edges. Keep the
          // visible bright return and the joints between stacked modules.
          const face = d => [p0[0]+h.n[0]*d+n[0]*.009,p0[1]+h.n[1]*d+n[1]*.009];
          const edge = Math.min(.047,fr.depth*.14);
          const a = face(edge), b = face(fr.depth-edge);
          const modules = Math.max(1, Math.round((zt-zb)/1.86));
          const cell = mix(look.solar,look.fin,.24);
          cell[3] = look.solar[3];
          for (let i=0; i<modules; i++) {
            const s = zb+(zt-zb)*i/modules+.026, t = zb+(zt-zb)*(i+1)/modules-.026;
            m.quad([[a,s],[b,s],[b,t],[a,t]],n,cell);
          }
        };
        side(P0,out0,-1);
        side(P1,out1,1);
        m.quad([[out0, zb], [out1, zb], [out1, zt], [out0, zt]], [h.n[0], h.n[1], 0], look.fin);
        m.quad([[P0, zt], [P1, zt], [out1, zt], [out0, zt]], [0, 0, 1], look.fin);
        m.quad([[P0, zb], [P1, zb], [out1, zb], [out0, zb]], [0, 0, -1], look.fin);
      }
    }
  }
  // 白い鋼の柱・梁（members。kind "dark" は暗い鋼）：点の並びに沿った角材
  if (look) for (const mb of f.members || []) {
    if (mb.kind === "weatheredI" && f.lectureArcade) continue;
    const P = mb.coords.map(toXY);
    for (let k = 0; k + 1 < P.length; k++) {
      const from = [P[k], g0 + mb.zs[k]], to = [P[k + 1], g0 + mb.zs[k + 1]];
      if (mb.kind === "downlight") {
        addTube(m, from, to, mb.size / 2, look.steelLo, 16);
        addTube(m, [P[k], from[1]-.012], from, mb.size*.39, [1,.92,.75,.5], 16);
      }
      else if (mb.kind === "plazaColumn") addTube(m, from, to, mb.size / 2, [.83,.83,.79,.625], 18);
      else if (mb.kind === "pipe") addTube(m, from, to, mb.size / 2, look.steelLo, 12);
      else addBeam(m, from, to, mb.size, mb.kind === "dark" ? look.canopy : mb.kind === "indoor" ? look.memberIndoor : look.member);
    }
  }
  if (look) for (const p of f.panels || []) {
    if (terrace.some(r=>r.panels?.includes(p))) continue;
    if (p.kind === "castArch" && f.lectureArcade) continue;
    if (p.louver) { drawArcadeBlade(m,p,g0,look.plazaLights,look.member[0]); continue; }
    addPanel(m, p, g0, look, c);
    if(p.libraryWeb)pierDetail(m,p,g0);
    if (p.kind === "formwork" && p.coords.length === 4) addLectureFormwork(m,p,g0,look);
  }
  if (look && f.lectureArcade) addLectureArcade(m, f, g0, look, seeded(hashStr(f.id)));
  if (look && f.arch?.seamPitch) addBarrelSeams(m,f.arch,g0,hAt,look);
  // ロンバルド帯・壁の時計（2026-11-15、西1号館）
  if (look && f.lombard) addLombard(m, f, ring, g0, c);
  if (look && f.clocks) {
    const hosts = wallHosts(ring, carves);
    for (const cl of f.clocks) addWallClock(m, cl, hosts, g0);
  }
  // ねじれた面（白い施釉れんが）
  if (look) for (const s of f.shells || []) addShell(m, s, g0, look, g0 + roof.H, f.libraryEast);
  if (look) for (const d of f.domes || []) addDome(m, d, g0 + (d.z ?? hAt(toXY(d.coords))), look);
}

// 車寄せの切石。アーチの輪郭で各石を切り、目地のすき間には下地の面を残す。
function addAshlar(m, points, n, half, g0, c, look, sides = [-1, 1]) {
  if (Math.abs(n[2]) > 0.01) return;
  const tangent = [n[1], -n[0]];
  const along = ([x, y]) => x * tangent[0] + y * tangent[1];
  const ring = points.map((p) => [along(p), p[2] - g0]);
  const minZ = Math.min(...ring.map((p) => p[1])), maxZ = Math.max(...ring.map((p) => p[1]));
  const minS = Math.min(...ring.map((p) => p[0])), maxS = Math.max(...ring.map((p) => p[0]));
  const course = 0.60, length = 1.42, joint = 0.009;
  const origin = points[0], start = along(origin);
  for (let row = Math.floor(minZ / course); row * course < maxZ; row++) {
    const z0 = row * course, shift = row % 2 ? length / 2 : 0;
    const band = clipHalf(clipHalf(ring, (p) => p[1] - z0 - joint), (p) => z0 + course - joint - p[1]);
    for (let col = Math.floor((minS - shift) / length); col * length + shift < maxS; col++) {
      const s0 = col * length + shift;
      const block = clipHalf(clipHalf(band, (p) => p[0] - s0 - joint), (p) => s0 + length - joint - p[0]);
      if (block.length < 3) continue;
      const triangles = earcut(block.flat());
      const hash = Math.sin(71 * row + 47 * col) * 43758.5453;
      const tone = hash - Math.floor(hash);
      const stone = tone > 0.83 ? mix(c, look.graniteDark, tone * 0.56) : mix(c, look.member, 0.13 + 0.27 * tone);
      for (const side of sides) {
        const normal = n.map((v) => v * side), offset = (half + 0.015) * side;
        for (const i of triangles) {
          const [s, z] = block[i];
          const xy = [origin[0] + (s - start) * tangent[0] + n[0] * offset, origin[1] + (s - start) * tangent[1] + n[1] * offset];
          const patina = Math.min(0.8, Math.max(0, (1.15 - z) * 1.2));
          m.vert(xy, g0 + z, normal, withFinish(mix(stone, look.graniteDark, patina), ASHLAR));
        }
      }
    }
  }
}

// 空中の平らな板（panels）：両面と小口。色は kind（ガラスは下が暗く上が明るい）
function addPanel(m0, p, g0, look, c) {
  if (p.bays && (p.kind === "foldedSash" || p.kind === "clayScreen")) return addFoldedScreen(m0,p,g0,look);
  if (p.kind === "faceBrick" && p.coords.length === 4) addFaceBrick(m0,p,g0,look);
  if (p.kind === "boardForm" && p.coords.length === 4) addBoardForm(m0,p,g0,look);
  // 穴あきの金属板は半透明の段（look.screen）に、透明なガラス（clear）はガラスの手すりと同じ半透明の段（look.glassy）に描く
  const transparent = p.kind === "clear" || p.kind === "tinted";
  const m = p.kind === "perforated" && look.screen ? look.screen : transparent && look.glassy ? look.glassy : m0;
  const P = p.coords.map(toXY);
  const Z = p.zs.map((z) => g0 + z);
  const k = P.length;
  if (p.kind === "pickets" && k === 4 && Z[3] > Z[0]) {
    addFence(m0, { coords: p.coords.slice(0, 2), height: Z[3] - Z[0], thickness: 0.035 }, null, look.trellis, Z);
    return;
  }
  // 面の法線（Newell）
  let nx = 0, ny = 0, nz = 0;
  for (let i = 0; i < k; i++) {
    const [a, b] = [i, (i + 1) % k];
    nx += (P[a][1] - P[b][1]) * (Z[a] + Z[b]);
    ny += (Z[a] - Z[b]) * (P[a][0] + P[b][0]);
    nz += (P[a][0] - P[b][0]) * (P[a][1] + P[b][1]);
  }
  const nl = Math.hypot(nx, ny, nz);
  if (nl < 1e-9) return;
  const n = [nx / nl, ny / nl, nz / nl];
  const h = p.thickness / 2;
  const zmin = Math.min(...Z);
  const zmax = Math.max(...Z);
  const colAt = (z) => {
    if(p.patioGlass)return [...look.frost[0].slice(0,3),1];
    if(p.libraryWeb)return webPaint;
    if(p.porchStone)return [.77,.76,.75,79/255];
    if (p.kind === "timber") return look.soffitWood;
    if (p.kind === "frost") return mix(look.glass[0], look.frost[0], 0.54);
    if (p.kind === "glass" || p.kind === "tinted") return mix(mix(look.glass[0], look.glass[1], 0.25), look.glass[1], zmax > zmin ? (z - zmin) / (zmax - zmin) : 0.5);
    if (p.kind === "clear") return p.diningPane ? withFinish(look.clear,81/255) : look.clear;
    if (p.kind === "ashlar") return mix(c, look.graniteDark, 0.40);
    if (p.kind === "faceBrick") return mix(look.graniteDark, look.frame, .42);
    return p.kind === "perforated" ? look.perforated : p.kind === "steel" ? look.steelHi : p.kind === "dark" ? look.canopy : p.kind === "white" ? look.member : p.kind === "red" ? look.redPanel : p.kind === "brick" ? look.redBrick : p.kind === "granite" ? look.graniteDark : c;
  };
  // 三角形に分ける：面の上の 2 次元（法線にいちばん直角な軸を落とす）で earcut
  const ax = Math.abs(n[0]) >= Math.abs(n[1]) && Math.abs(n[0]) >= Math.abs(n[2]) ? 0 : Math.abs(n[1]) >= Math.abs(n[2]) ? 1 : 2;
  const pts3 = P.map((q, i) => [q[0], q[1], Z[i]]);
  if (p.kind === "ashlar" && !p.porchStone) addAshlar(m, pts3, n, h, g0, c, look);
  const flat = pts3.flatMap((q) => (ax === 0 ? [q[1], q[2]] : ax === 1 ? [q[0], q[2]] : [q[0], q[1]]));
  const idx = earcut(flat, [], 2);
  for (const sg of [1, -1]) {
    const off = [n[0] * h * sg, n[1] * h * sg, n[2] * h * sg];
    for (const i of idx) {
      const q = pts3[i];
      m.vert([q[0] + off[0], q[1] + off[1]], q[2] + off[2], [n[0] * sg, n[1] * sg, n[2] * sg], colAt(q[2]));
    }
  }
  // 小口
  for (let i = 0; i < k; i++) {
    const [a, b] = [pts3[i], pts3[(i + 1) % k]];
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    let s = [e[1] * n[2] - e[2] * n[1], e[2] * n[0] - e[0] * n[2], e[0] * n[1] - e[1] * n[0]];
    const sl = Math.hypot(...s) || 1;
    s = s.map((v) => v / sl);
    const pa = [a[0] + n[0] * h, a[1] + n[1] * h, a[2] + n[2] * h];
    const pb = [b[0] + n[0] * h, b[1] + n[1] * h, b[2] + n[2] * h];
    const qa = [a[0] - n[0] * h, a[1] - n[1] * h, a[2] - n[2] * h];
    const qb = [b[0] - n[0] * h, b[1] - n[1] * h, b[2] - n[2] * h];
    const curvedStone = p.kind === "ashlar" && !p.porchStone && Math.abs(e[2]) > 0.008 && Math.hypot(...e) < 0.65;
    const col = curvedStone ? mix(c, look.member, 0.06 + 0.08 * (i % 3)) : colAt((a[2] + b[2]) / 2);
    [pa, pb, qb, pa, qb, qa].forEach((q) => m.vert([q[0], q[1]], q[2], s, col));
    if (p.kind === "ashlar" && !p.porchStone && Math.abs(e[2]) > 1) addAshlar(m, [pa, pb, qb, qa], s, 0, g0, c, look, [1]);
  }
}

// 屋根の丸い天窓（domes）：低い台（0.25m。建物の色）の上に、半径 r・高さ 0.55r の球の一部（乳白色）
function addDome(m, d, zb, look) {
  const c = toXY(d.coords);
  const r = d.r;
  const SEG = 16;
  const curb = 0.25;
  const col = look.dome;
  const ring = Array.from({ length: SEG + 1 }, (_, i) => [Math.cos((2 * Math.PI * i) / SEG), Math.sin((2 * Math.PI * i) / SEG)]);
  for (let i = 0; i < SEG; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    const nn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0];
    m.quad([[[c[0] + a[0] * r, c[1] + a[1] * r], zb], [[c[0] + b[0] * r, c[1] + b[1] * r], zb], [[c[0] + b[0] * r, c[1] + b[1] * r], zb + curb], [[c[0] + a[0] * r, c[1] + a[1] * r], zb + curb]], nn, look.domeCurb);
  }
  // 球の一部：球の中心は台の上から下へ、高さ hgt の帽子になるところ
  const hgt = 0.55 * r;
  const R = (r * r + hgt * hgt) / (2 * hgt);
  const zc = zb + curb + hgt - R;
  const a0 = Math.asin(Math.min(1, r / R));
  const RINGS = 5;
  for (let j = 0; j < RINGS; j++) {
    const t0 = a0 * (1 - j / RINGS);
    const t1 = a0 * (1 - (j + 1) / RINGS);
    for (let i = 0; i < SEG; i++) {
      const [a, b] = [ring[i], ring[i + 1]];
      const v = (rr, t) => [[c[0] + rr[0] * R * Math.sin(t), c[1] + rr[1] * R * Math.sin(t)], zc + R * Math.cos(t)];
      const nv = (rr, t) => [rr[0] * Math.sin(t), rr[1] * Math.sin(t), Math.cos(t)];
      const p = [v(a, t0), v(b, t0), v(b, t1), v(a, t1)];
      const ns = [nv(a, t0), nv(b, t0), nv(b, t1), nv(a, t1)];
      [0, 1, 2, 0, 2, 3].forEach((q) => m.vert(p[q][0], p[q][1], ns[q], col));
    }
  }
}

// 窓を描ける壁：建物のふちの辺（外向き）と、くり抜きのふちの辺（くり抜きの中向き）
export function wallHosts(ring, carves) {
  const out = [];
  const add = (r, sgn) => {
    const ccw = ringArea(r) > 0;
    r.forEach((a, i) => {
      const b = r[(i + 1) % r.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.2) return;
      const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      const nOut = ccw ? [u[1], -u[0]] : [-u[1], u[0]]; // 形の外向き
      out.push({ a, b, u, L, n: [nOut[0] * sgn, nOut[1] * sgn] });
    });
  };
  add(ring, 1);
  carves.forEach((cv) => add(cv.ring, -1));
  return out;
}
// 2点 q（壁ぞいの両端）にいちばん合う壁：両端とも線から WIN_REACH 以内・ほぼ平行（どちらも満たすうち、遠いほうの点の近さで）。
// 点はその壁の線の上へ移して、辺の中に収める（clamp が false なら収めない：文字の行は、ほぼ一直線に続くとなりの辺へはみ出してよい）。
// 返す a・b は壁の上の両端（a→b は辺の向き）
const WIN_REACH = 0.8;
export function hostOf(hosts, q, clamp = true) {
  const d = [q[1][0] - q[0][0], q[1][1] - q[0][1]];
  const dl = Math.hypot(d[0], d[1]);
  if (dl < 1e-3) return null;
  let best = null;
  for (const h of hosts) {
    if (Math.abs((d[0] * h.u[0] + d[1] * h.u[1]) / dl) < 0.96) continue;
    const t = q.map((p) => (p[0] - h.a[0]) * h.u[0] + (p[1] - h.a[1]) * h.u[1]);
    const off = q.map((p) => Math.abs((p[0] - h.a[0]) * h.u[1] - (p[1] - h.a[1]) * h.u[0]));
    const far = Math.max(...off);
    if (far > WIN_REACH || Math.max(...t) < 0.05 || Math.min(...t) > h.L - 0.05) continue;
    if (!best || far < best.far) best = { h, t, far };
  }
  if (!best) return null;
  const { h } = best;
  const [t0, t1] = [Math.min(...best.t), Math.max(...best.t)].map((v) => (clamp ? Math.min(h.L, Math.max(0, v)) : v));
  if (t1 - t0 < 0.05) return null;
  return { a: [h.a[0] + h.u[0] * t0, h.a[1] + h.u[1] * t0], b: [h.a[0] + h.u[0] * t1, h.a[1] + h.u[1] * t1], u: h.u, n: h.n, L: t1 - t0 };
}
// 窓・扉 w を、壁の上の a→b（host）に。面から少し出して、ガラス（下は暗く上は明るい）・奥の暗いガラス・格子・扉の板と、まわりの枠・
// 縦に分ける桟（panes）・横の桟（rows）・扉の上のがらり（louver）
const WIN_OFF = 0.015;
// 壁のパネルの目地（joints）：面からの出（窓より奥）と幅（実物より太く：細いと遠くで点々に見える）
const JOINT_OFF = 0.008;
const JOINT_W = 0.045;
const TILE_JW = 0.016; // タイルの目地の幅（tiles。実物 1cm より太く：細いと遠くで点々に見える）
const WIN_FRAME = 0.06; // 枠の幅
const WIN_DEPTH = 0.04; // 枠の出（面から）
const ARCH_SEG = 12; // アーチの窓の弧を折れ線にする区切りの数（壁の穴・ガラス・枠・見込みで同じ）
function addWindow(m, w, host, g0, look) {
  if (w.arch > 0) return addArchWindow(m, w, host, g0, look);
  const { a, u, n, L } = host;
  const N = [n[0], n[1], 0];
  // 奥まった窓（recess m。西3号館）：ガラス・枠・桟・扉の板は面から recess m 奥に。口のまわりの見込みと窓台は addReveal（壁の色 look.wallC）
  const rc = w.recess > 0 ? w.recess : 0;
  const at = (s, d) => [a[0] + u[0] * s + n[0] * (d - rc), a[1] + u[1] * s + n[1] * (d - rc)];
  const z0 = g0 + w.bottom;
  const z1 = g0 + w.top;
  if (rc && look.wallC) addReveal(m, host, z0, z1, rc, w.sill || 0, look.wallC);
  if (w.threeSash)return threeSash(m,w,g0,look.glassy);
  if (w.rearSash)return serviceSash(m,w,g0);
  if (w.storeSash)return storeUpperSash(m,w,g0);
  if (w.westSash)return westSash(m,w,g0);
  if (w.storeShutter)return courtShutter(m,g0);
  if (w.courtSash)return courtSash(m,w,host,g0,look);
  const rect = (s0, s1, b, t, d, cs, into = m) => {
    const A = at(s0, d);
    const B = at(s1, d);
    const c4 = Array.isArray(cs[0]) ? cs : [cs, cs, cs, cs];
    into.quadColors([[A, b], [B, b], [B, t], [A, t]], N, c4);
  };
  // 枠の角材：前の面・上の面・両わき
  const bar = (s0, s1, b, t, col, depth = WIN_DEPTH) => {
    rect(s0, s1, b, t, WIN_OFF + depth, col);
    const tp = [at(s0, WIN_OFF), at(s1, WIN_OFF), at(s1, WIN_OFF + depth), at(s0, WIN_OFF + depth)];
    m.quad([[tp[0], t], [tp[1], t], [tp[2], t], [tp[3], t]], [0, 0, 1], col);
    [[s0, -1], [s1, 1]].forEach(([sv, sg]) => {
      const p0 = at(sv, WIN_OFF);
      const p1 = at(sv, WIN_OFF + depth);
      m.quad([[p0, b], [p1, b], [p1, t], [p0, t]], [u[0] * sg, u[1] * sg, 0], col);
    });
  };
  const fr = w.hallClerestory ? .036 : w.pull === "vertical" ? 0.039 : WIN_FRAME;
  const kind = w.kind || "glass";
  // 口だけ（opening）：殻の壁に穴をあける（holedMesh）だけで、ガラスも枠も描かない（中の階の壁がガラスと枠を持つ）
  if (kind === "opening") return;
  if (w.pocket) {
    // 見込みのさらに奥に窓台・天井・袖・背面を置く。ガラス越しの視差は視点で変わる。
    const depth = w.pocket;
    rect(0, L, z0, z1, -depth, [look.reveal, look.reveal, look.dark, look.dark]);
    const ledge = [at(0, 0), at(L, 0), at(L, -depth), at(0, -depth)];
    m.quad(ledge.map(p => [p, z0]), [0, 0, 1], look.frame);
    m.quad(ledge.map(p => [p, z1]), [0, 0, -1], look.reveal);
    for (const [s, side] of [[0, 1], [L, -1]]) {
      const p = at(s, 0), q = at(s, -depth);
      m.quad([[p, z0], [q, z0], [q, z1], [p, z1]], [u[0] * side, u[1] * side, 0], look.reveal);
    }
    if (w.sash === "vented") {
      const panes = w.panes || 1, sill = z0 + 0.20, head = Math.max(sill, z1 - (w.louver || 0.38));
      const blade = (a, b, front, back, z, rise, color) => {
        m.quad([[at(a, front), z], [at(b, front), z], [at(b, back), z + rise], [at(a, back), z + rise]], null, color);
      };
      rect(0, L, sill, head, WIN_OFF, [look.glass[0], look.glass[0], look.glass[1], look.glass[1]], look.glassy);
      for (let i = 0; i < panes; i++) {
        const a = L * i / panes, b = L * (i + 1) / panes;
        const low = head - (head - sill - 0.06) * (w.blinds?.[i] || 0);
        // 閉じ気味の羽根は隣の羽根に少し重なる。手前の折れで薄い縁だけが光る。
        for (let z = head - 0.042; z > low; z -= 0.039) {
          blade(a + 0.037, b - 0.037, -0.17, -0.182, z, 0.010, look.blindLip);
          blade(a + 0.037, b - 0.037, -0.182, -0.205, z + 0.010, 0.034, look.blind);
        }
        if (low < head - 0.045) rect(a + 0.037, b - 0.037, low, low + 0.027, -0.17, look.blind);
        bar(a, a + 0.052, z0, z1, look.bronze, 0.055);
        // 各窓の上の換気がらりと、窓台の下の通気口。羽根と奥板の間を空ける。
        rect(a, b, head, z1, -0.11, look.dark);
        rect(a, b, z0, sill, -0.11, look.dark);
        for (let z = head + 0.055; z < z1 - 0.025; z += 0.072) blade(a + 0.03, b - 0.03, 0.052, -0.053, z, 0.042, look.bronze);
        blade(a + 0.03, b - 0.03, 0.048, -0.053, z0 + 0.08, 0.035, look.bronze);
      }
      bar(L - 0.05, L, z0, z1, look.bronze);
      for (const z of [z0 + 0.025, sill, head, z1 - 0.025]) bar(0, L, z - 0.025, z + 0.025, look.bronze, 0.075);
      return;
    }
  }
  const sash = w.frame === "silverSash";
  const frameCol = sash ? [...mix(look.member,look.frame,.35).slice(0,3),.5] : w.frame === "bronzeSash" ? look.bronze : kind === "door" || w.frame === "light" ? look.frame : look.mullion;
  if (kind === "autodoor") {
    // 自動ドア：口の両わきの枠・上の枠と、その上の戸を動かす箱（板は campus3dDoors の自動ドアのレイヤーが開き具合ごとに描く）。
    // 板は壁の面の少し内（両わきのはめ殺しのガラスの内を滑る）
    bar(0, fr, z0, z1, frameCol);
    bar(L - fr, L, z0, z1, frameCol);
    bar(-0.05, L + 0.05, z1 - fr, z1 + 0.16, frameCol, 0.12);
    if (w.shutter) pushAutoDoor({ a: at(fr, 0), b: at(L - fr, 0), z0, z1: z1 - fr, n: [n[0], n[1]], off: -0.07, kind: "shutter", motif: w.shutter });
    else pushAutoSpan(at, fr, L - fr, z0, z1 - fr, n, -0.07);
    return;
  }
  if (kind === "glassdoor" && w.pull === "vertical") {
    const start = at(fr,0), end = at(L-fr,0);
    const leftToRight = u[0]*n[1] - u[1]*n[0] > 0;
    pushAutoDoor({ kind:"room", glazed:true, pull:"vertical", a:leftToRight ? start : end,
      b:leftToRight ? end : start, width:L-2*fr, n:[...n], off:WIN_OFF, z0, z1:z1-fr });
    bar(0, fr, z0, z1, frameCol);
    bar(L-fr, L, z0, z1, frameCol);
    bar(0, L, z1-fr, z1, frameCol);
    // Flush access plate and the small covered outlet on the stationary wall.
    bar(L+.16,L+.32,z0+1.12,z0+1.34,frameCol,.018);
    bar(L+.18,L+.30,z0+1.15,z0+1.31,look.frame,.026);
    bar(L+.19,L+.265,z0+.22,z0+.35,look.mullion,.025);
    return;
  }
  if (kind === "glass" || kind === "glassdoor") {
    // 空を映すので、地面までのガラスの帯（wallSeg）より少し明るく
    const smoked = w.glazing === "smoked";
    // Interpolate the tint only. The fourth channel selects a shader.
    // Interpolating it with bronze painted a strip of curtain wall,
    // frit and artificial light across the middle of a smoked pane.
    const [lo, hi] = smoked ? [withFinish(mix(look.dark,look.bronze,.29),look.dark[3]),
      mix(look.dark,look.glassRoof,.48)] : look.glass;
    const lo2 = mix(lo, hi, 0.3);
    // 中の見える建物（look.pane）は半透明で重ねる（壁には穴があいている）
    const pane = w.pocket ? look.glassy : look.pane;
    // Tag opaque street-facing panes only. No light is put on transparent
    // walls or in front of modelled rooms. The seed is fixed in world space.
    const lit = !pane && !smoked && kind==="glass" && L>.47 && w.bottom>.4 &&
      z1-z0>.55 && z1-z0<3.6 && lo[3]===GLAZING &&
      Math.sin(a[0]*4.111+a[1]*2.397+w.top*8.253)>.421;
    const sill = lit ? withFinish(lo2,SILL_LIGHT) : lo2;
    const head = lit ? withFinish(hi,HEAD_LIGHT) : hi;
    rect(0, L, z0, z1, WIN_OFF, [sill, sill, head, head], (smoked && pane ? look.veil : pane) || m);
  } else if (kind === "frost" && w.hallClerestory) {
    // The exterior face of the same cast glass as the high lobby sash.
    rect(0,L,z0,z1,WIN_OFF,[0,0,1,83/255]);
  } else if (kind === "frost" && w.frame === "bronzeSash") {
    const count=w.panes||1;
    for(let i=0;i<count;i++) {
      const a=L*i/count,b=L*(i+1)/count;
      const lower=mix(look.frost[1],look.frame,i>=count*.68 ? .64 : .20+.17*(i%3));
      const upper=withFinish(mix(look.glass[0],look.frame,.14+.10*(i%4)),lower[3]);
      rect(a,b,z0,z1,WIN_OFF,[lower,lower,upper,upper]);
    }
  } else if (kind === "frost") {
    // すりガラス（白っぽく、上ほど明るい。70周年記念講堂の入口の上の帯）
    rect(0, L, z0, z1, WIN_OFF, [look.frost[0], look.frost[0], look.frost[1], look.frost[1]]);
  } else if (kind === "dark") {
    // ガラスと見込みの影は一枚の面を分けて張る。上方のガラスにはその時刻の空の色を薄く映す。
    const right = L - Math.min(fr + 0.16, L * 0.35);
    const top = z1 - Math.min(fr + 0.18, (z1 - z0) * 0.35);
    const sky = mix(look.dark, look.glass[1], 0.14);
    rect(0, right, z0, top, WIN_OFF, [look.dark, look.dark, sky, sky]);
    rect(right, L, z0, top, WIN_OFF, look.reveal);
    rect(0, L, top, z1, WIN_OFF, look.reveal);
  } else if (kind === "grille" && w.grille === "condenser") {
    const center=L*.44, z=(z0+z1)/2, R=Math.min(L*.39,(z1-z0)*.44);
    const P=(i,r,d) => [at(center+r*Math.cos(i),WIN_OFF+d),z+r*Math.sin(i)];
    rect(0,L,z0,z1,WIN_OFF,look.glazed);
    const ring=(a,b,d,c) => {
      for(let k=0;k<24;k++) {
        const ang=k*Math.PI/12, end=(k+1)*Math.PI/12;
        m.quad([P(ang,a,d),P(ang,b,d),P(end,b,d),P(end,a,d)],N,c);
      }
    };
    ring(0,R,.016,look.steelLo);
    for(let i=0;i<5;i++) {
      const a=i*2*Math.PI/5;
      m.quad([P(a,.03,.019),P(a+.14,R*.92,.019),P(a+.57,R*.79,.022),P(a+.37,R*.30,.022)],N,look.grille);
    }
    for(let i=1;i<=5;i++) ring(R*i/5-.007,R*i/5,.026,look.frameSteel);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      m.quad([P(a,.04,.030),P(a,R,.030),P(a+.018,R,.030),P(a+.035,.04,.030)],N,look.frameSteel);
    }
    ring(0,.045,.031,look.steelHi);
    return;
  } else if (kind === "grille") {
    rect(0, L, z0, z1, WIN_OFF, look.dark);
    // 格子：0.16m の升目
    const k = Math.max(1, Math.round((L - 2 * fr) / 0.16));
    for (let i = 1; i < k; i++) {
      const sv = fr + ((L - 2 * fr) * i) / k;
      bar(sv - 0.012, sv + 0.012, z0 + fr, z1 - fr, look.grille, 0.02);
    }
    const kz = Math.max(1, Math.round((w.top - w.bottom - 2 * fr) / 0.16));
    for (let i = 1; i < kz; i++) {
      const zv = z0 + fr + ((z1 - z0 - 2 * fr) * i) / kz;
      bar(fr, L - fr, zv - 0.012, zv + 0.012, look.grille, 0.02);
    }
  } else {
    rect(0, L, z0, z1, WIN_OFF, look.door);
  }
  // がらり（扉の上）：横の羽根 0.07m おき
  if (w.louver) {
    const zl = z1 - w.louver;
    rect(fr, L - fr, zl, z1 - fr, WIN_OFF + 0.003, look.dark);
    for (let zv = zl + 0.05; zv < z1 - fr - 0.02; zv += 0.07) bar(fr, L - fr, zv - 0.015, zv + 0.015, look.door, 0.025);
    bar(0, L, zl - fr / 2, zl + fr / 2, frameCol);
  }
  // まわりの枠
  bar(0, L, z0, z0 + fr, frameCol);
  bar(0, L, z1 - fr, z1, frameCol);
  bar(0, fr, z0, z1, frameCol);
  bar(L - fr, L, z0, z1, frameCol);
  // 縦の桟・横の桟
  const panes = w.panes || (kind === "glassdoor" ? 2 : 1);
  for (let i = 1; i < panes; i++) {
    const sv = (L * i) / panes;
    bar(sv - fr / 2, sv + fr / 2, z0, kind === "door" && w.louver ? z1 - w.louver : z1, frameCol);
  }
  for (const r of w.rows || []) bar(0, L, g0 + r - fr / 2, g0 + r + fr / 2, frameCol);
  if(w.honSash && w.kind==="glass" && L>.66) bar(L/2-.019,L/2+.019,z0+fr,g0+w.rows[0],frameCol,.023);
  if (sash) {
    // Separate aluminum sashes, rubber glazing beads and sliding tracks within the structural mullions.
    const rails = [z0, ...(w.rows || []).map(h => g0+h), z1];
    const seal = mix(look.frame,look.dark,.55);
    for (let bay=0;bay<panes;bay++) for (let row=1;row<rails.length;row++) {
      const a=L*bay/panes+(bay ? fr/2 : fr), b=L*(bay+1)/panes-(bay+1===panes ? fr : fr/2);
      const lo=rails[row-1]+(row===1 ? fr : fr/2), hi=rails[row]-(row===rails.length-1 ? fr : fr/2);
      if (b-a<.18 || hi-lo<.16) continue;
      const rim=.025, depth=bay%2 ? .018 : .03;
      bar(a,b,lo,lo+rim,frameCol,depth); bar(a,b,hi-rim,hi,frameCol,depth);
      bar(a,a+rim,lo+rim,hi-rim,frameCol,depth); bar(b-rim,b,lo+rim,hi-rim,frameCol,depth);
      rect(a+rim,b-rim,lo+rim,lo+rim+.012,WIN_OFF+.008,seal);
      if (row===2 && bay%2===0) bar(b-.053,b-.035,lo+.24,lo+.36,seal,.038);
    }
  }
  // ガラスの扉の取っ手（横の棒）
  if (kind === "glassdoor") bar(fr, L - fr, z0 + 1.0, z0 + 1.04, frameCol, 0.07);
}

// 奥まった窓の口のまわり（壁に穴をあけたところ）：両わきの見込み（口の中を向く）・上の見込み（下向き）・窓台（上向き。面から so m 出し、
// 出たぶんの小口と下の面も）。色は壁の色（横向きの面・上向きの面は光の当たり方で明るさが変わる）
function addReveal(m, host, z0, z1, rc, so, col) {
  const { a, u, n, L } = host;
  const P = (s, d) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d];
  const c4 = [col, col, col, col];
  m.quadColors([[P(0, 0), z0], [P(0, -rc), z0], [P(0, -rc), z1], [P(0, 0), z1]], [u[0], u[1], 0], c4);
  m.quadColors([[P(L, -rc), z0], [P(L, 0), z0], [P(L, 0), z1], [P(L, -rc), z1]], [-u[0], -u[1], 0], c4);
  m.quadColors([[P(0, 0), z1], [P(0, -rc), z1], [P(L, -rc), z1], [P(L, 0), z1]], [0, 0, -1], c4);
  m.quadColors([[P(0, so), z0], [P(L, so), z0], [P(L, -rc), z0], [P(0, -rc), z0]], [0, 0, 1], c4);
  if (so > 0) {
    const zb = z0 - 0.06;
    m.quadColors([[P(0, so), zb], [P(L, so), zb], [P(L, so), z0], [P(0, so), z0]], [n[0], n[1], 0], c4);
    m.quadColors([[P(0, 0), zb], [P(0, so), zb], [P(0, so), z0], [P(0, 0), z0]], [-u[0], -u[1], 0], c4);
    m.quadColors([[P(L, so), zb], [P(L, 0), zb], [P(L, 0), z0], [P(L, so), z0]], [u[0], u[1], 0], c4);
    m.quadColors([[P(0, so), zb], [P(0, 0), zb], [P(L, 0), zb], [P(L, so), zb]], [0, 0, -1], c4);
  }
}

// アーチの窓・扉（arch。2026-11-15、西1号館）：上の端は両端の上の角から arch m 上がる円弧（archTop）。ガラス・扉の板は縦の帯ごとに弧まで、
// 枠は前の面の細い帯（下・両わき・弧）、縦の桟は弧まで、横の桟は弧より下のところだけ。奥まった窓（recess）は見込みも弧に沿う（addArchReveal）
function addArchWindow(m, w, host, g0, look) {
  const { a, u, n, L } = host;
  const N = [n[0], n[1], 0];
  const rc = w.recess > 0 ? w.recess : 0;
  const at = (s, d) => [a[0] + u[0] * s + n[0] * (d - rc), a[1] + u[1] * s + n[1] * (d - rc)];
  const z0 = g0 + w.bottom;
  const z1 = g0 + w.top;
  const top = (s) => archTop(s, L, w.arch, z1);
  if (rc && look.wallC) addArchReveal(m, host, z0, top, rc, w.sill || 0, look.wallC);
  const kind = w.kind || "glass";
  if (kind === "opening") return;
  const ss = Array.from({ length: ARCH_SEG + 1 }, (_, k) => (L * k) / ARCH_SEG);
  const fill = (cBot, cTopAt, d, into = m) => {
    for (let k = 0; k < ARCH_SEG; k++) {
      const s0 = ss[k], s1 = ss[k + 1];
      into.quadColors([[at(s0, d), z0], [at(s1, d), z0], [at(s1, d), top(s1)], [at(s0, d), top(s0)]], N, [cBot, cBot, cTopAt(top(s1)), cTopAt(top(s0))]);
    }
  };
  if (kind === "glass" || kind === "glassdoor") {
    const [lo, hi] = look.glass;
    const lo2 = mix(lo, hi, 0.3);
    const gc = (z) => mix(lo2, hi, Math.min(1, Math.max(0, (z - z0) / Math.max(0.1, z1 - z0))));
    fill(lo2, gc, WIN_OFF, look.pane || m);
  } else if (kind === "frost") fill(look.frost[0], () => look.frost[1], WIN_OFF);
  else if (kind === "dark" || kind === "grille") fill(look.dark, () => look.dark, WIN_OFF);
  else fill(look.door, () => look.door, WIN_OFF);
  const frameCol = kind === "door" || w.frame === "light" ? look.frame : look.mullion;
  const fr = WIN_FRAME;
  const d1 = WIN_OFF + WIN_DEPTH;
  const strip = (s0, s1, b0, b1, t0, t1) => m.quad([[at(s0, d1), b0], [at(s1, d1), b1], [at(s1, d1), t1], [at(s0, d1), t0]], N, frameCol);
  strip(0, L, z0, z0, z0 + fr, z0 + fr);
  strip(0, fr, z0, z0, top(0), top(fr));
  strip(L - fr, L, z0, z0, top(L - fr), top(L));
  for (let k = 0; k < ARCH_SEG; k++) strip(ss[k], ss[k + 1], top(ss[k]) - fr, top(ss[k + 1]) - fr, top(ss[k]), top(ss[k + 1]));
  const panes = w.panes || (kind === "glassdoor" ? 2 : 1);
  for (let i = 1; i < panes; i++) {
    const sv = (L * i) / panes;
    strip(sv - fr / 2, sv + fr / 2, z0, z0, top(sv - fr / 2), top(sv + fr / 2));
  }
  // 横の桟：弧が桟の上より高いところ（左右対称の弧なので [sa, L − sa]。二分法）
  for (const r of w.rows || []) {
    const zr = g0 + r + fr / 2;
    if (zr >= z1 - 0.02) continue;
    let sa = 0;
    if (top(0) < zr) {
      let lo = 0, hi = L / 2;
      for (let it = 0; it < 24; it++) {
        const mid = (lo + hi) / 2;
        if (top(mid) < zr) lo = mid;
        else hi = mid;
      }
      sa = hi;
    }
    if (L - 2 * sa > 0.05) strip(sa, L - sa, zr - fr, zr - fr, zr, zr);
  }
  if (kind === "glassdoor") strip(fr, L - fr, z0 + 1.0, z0 + 1.0, z0 + 1.04, z0 + 1.04);
}
// アーチの窓の口のまわり：両わきの見込み（下の端〜起拱）、弧の見込み（口の中・下を向く帯）、窓台（addReveal と同じ）
function addArchReveal(m, host, z0, top, rc, so, col) {
  const { a, u, n, L } = host;
  const P = (s, d) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d];
  const c4 = [col, col, col, col];
  const zs0 = top(0), zs1 = top(L);
  m.quadColors([[P(0, 0), z0], [P(0, -rc), z0], [P(0, -rc), zs0], [P(0, 0), zs0]], [u[0], u[1], 0], c4);
  m.quadColors([[P(L, -rc), z0], [P(L, 0), z0], [P(L, 0), zs1], [P(L, -rc), zs1]], [-u[0], -u[1], 0], c4);
  for (let k = 0; k < ARCH_SEG; k++) {
    const s0 = (L * k) / ARCH_SEG, s1 = (L * (k + 1)) / ARCH_SEG;
    const za = top(s0), zb = top(s1);
    const ds = s1 - s0, dz = zb - za, l = Math.hypot(ds, dz) || 1;
    const nn = [(u[0] * dz) / l, (u[1] * dz) / l, -ds / l];
    m.quadColors([[P(s0, 0), za], [P(s0, -rc), za], [P(s1, -rc), zb], [P(s1, 0), zb]], nn, c4);
  }
  m.quadColors([[P(0, so), z0], [P(L, so), z0], [P(L, -rc), z0], [P(0, -rc), z0]], [0, 0, 1], c4);
  if (so > 0) {
    const zb = z0 - 0.06;
    m.quadColors([[P(0, so), zb], [P(L, so), zb], [P(L, so), z0], [P(0, so), z0]], [n[0], n[1], 0], c4);
    m.quadColors([[P(0, 0), zb], [P(0, so), zb], [P(0, so), z0], [P(0, 0), z0]], [-u[0], -u[1], 0], c4);
    m.quadColors([[P(L, so), zb], [P(L, 0), zb], [P(L, 0), z0], [P(L, so), z0]], [u[0], u[1], 0], c4);
    m.quadColors([[P(0, so), zb], [P(0, 0), zb], [P(L, 0), zb], [P(L, so), zb]], [0, 0, -1], c4);
  }
}

// ロンバルド帯（lombard。2026-11-15、西1号館の手すり壁・塔屋・ポーチの上の端）：辺ごとに、上の 4 割は壁から depth 出た帯（前・下・上の面）、
// 下は小さな半円のアーチの列（間隔 pitch。前の面と弧の下の面）と、アーチのあいだの持ち送りの下の面。テラコッタ（壁より少し赤みのある色）。
// 出隅では帯を depth だけ延ばして、となりの辺の帯と角で重ねる
const LOMB_SEG = 6;
function addLombard(m, f, ring, g0, c) {
  const lb = f.lombard;
  const ccw = ringArea(ring) > 0;
  const col = [c[0] * 0.95, c[1] * 0.89, c[2] * 0.8, c[3]];
  const zb = g0 + lb.z, zt = zb + lb.h, zm = zb + lb.h * 0.6;
  const d = lb.depth, da = lb.depth * 0.75;
  const nV = ring.length;
  const convex = (i) => {
    const p = ring[(i + nV - 1) % nV], v = ring[i], q = ring[(i + 1) % nV];
    const cr = (v[0] - p[0]) * (q[1] - v[1]) - (v[1] - p[1]) * (q[0] - v[0]);
    return cr > 0 === ccw;
  };
  for (let i = 0; i < nV; i++) {
    if (lb.sides && lb.sides[i] === false) continue;
    const A = ring[i], B = ring[(i + 1) % nV];
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (L < 0.3) continue;
    const u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
    const nO = ccw ? [u[1], -u[0]] : [-u[1], u[0]];
    const N = [nO[0], nO[1], 0];
    const P = (s, dd) => [A[0] + u[0] * s + nO[0] * dd, A[1] + u[1] * s + nO[1] * dd];
    // 帯：出隅は延ばす（となりの辺が描かれないときも延ばす）
    const e0 = convex(i) ? -d : 0, e1 = convex((i + 1) % nV) ? L + d : L;
    m.quad([[P(e0, d), zm], [P(e1, d), zm], [P(e1, d), zt], [P(e0, d), zt]], N, col);
    m.quad([[P(e0, 0), zm], [P(e1, 0), zm], [P(e1, d), zm], [P(e0, d), zm]], [0, 0, -1], col);
    m.quad([[P(e0, d), zt], [P(e1, d), zt], [P(e1, 0), zt], [P(e0, 0), zt]], [0, 0, 1], col);
    // アーチの列（辺の長さを pitch に近い等分）
    const nA = Math.max(1, Math.round(L / lb.pitch));
    const pw = L / nA;
    const leg = pw * 0.2;
    const span = pw - leg;
    const rA = Math.min(span / 2, (zm - zb) * 0.75);
    const zSpring = zm - rA - (zm - zb) * 0.08;
    for (let k = 0; k < nA; k++) {
      const s0 = k * pw;
      // 持ち送り（両わきの脚）：前の面と下の面
      for (const [la, lb2] of [[s0, s0 + leg / 2], [s0 + pw - leg / 2, s0 + pw]]) {
        m.quad([[P(la, da), zb], [P(lb2, da), zb], [P(lb2, da), zm], [P(la, da), zm]], N, col);
        m.quad([[P(la, 0), zb], [P(lb2, 0), zb], [P(lb2, da), zb], [P(la, da), zb]], [0, 0, -1], col);
      }
      // 弧：前の面（弧から帯の下まで）と弧の下の面
      const ca = s0 + leg / 2;
      const arcZ = (s) => zSpring + Math.sqrt(Math.max(0, rA * rA - (s - ca - span / 2) ** 2)) * (rA > 1e-6 ? 1 : 0);
      for (let j = 0; j < LOMB_SEG; j++) {
        const sa = ca + (span * j) / LOMB_SEG, sb = ca + (span * (j + 1)) / LOMB_SEG;
        const za = Math.max(zb, Math.min(zm, arcZ(sa))), zbb = Math.max(zb, Math.min(zm, arcZ(sb)));
        m.quad([[P(sa, da), za], [P(sb, da), zbb], [P(sb, da), zm], [P(sa, da), zm]], N, col);
        const ds = sb - sa, dz = zbb - za, l = Math.hypot(ds, dz) || 1;
        m.quad([[P(sa, 0), za], [P(sb, 0), zbb], [P(sb, da), zbb], [P(sa, da), za]], [(u[0] * dz) / l, (u[1] * dz) / l, -ds / l], [col[0] * 0.82, col[1] * 0.82, col[2] * 0.82, col[3]]);
      }
    }
  }
}

// 壁の時計（clocks。2026-11-15、西1号館の正面）：壁ぞいの 2 点が文字盤の直径。黒い鉄の輪（前の面と外の見込み）、内の細い輪、
// 12 の棒の目盛り（3・6・9・12 は太い）、時針・分針と中心の丸。文字盤の面は壁のタイルのまま（写真 82-pic-cultural-properties07）
function addWallClock(m, cl, hosts, g0) {
  const h = hostOf(hosts, cl.coords.map(toXY), false);
  if (!h) return;
  const R = h.L / 2;
  const cz = g0 + cl.z;
  const N = [h.n[0], h.n[1], 0];
  const at = (s, dd) => [h.a[0] + h.u[0] * s + h.n[0] * dd, h.a[1] + h.u[1] * s + h.n[1] * dd];
  const P = (r, ang, dd) => [at(R + r * Math.cos(ang), dd), cz + r * Math.sin(ang)];
  const ink = [0.13, 0.13, 0.14, 1];
  const SEG = 48;
  const ringFace = (r0, r1, dd) => {
    for (let i = 0; i < SEG; i++) {
      const a0 = (i / SEG) * 2 * Math.PI, a1 = ((i + 1) / SEG) * 2 * Math.PI;
      m.quad([P(r0, a0, dd), P(r1, a0, dd), P(r1, a1, dd), P(r0, a1, dd)], N, ink);
    }
  };
  ringFace(R * 0.88, R, 0.04);
  for (let i = 0; i < SEG; i++) {
    const a0 = (i / SEG) * 2 * Math.PI, a1 = ((i + 1) / SEG) * 2 * Math.PI, am = (a0 + a1) / 2;
    m.quad([P(R, a1, 0), P(R, a0, 0), P(R, a0, 0.04), P(R, a1, 0.04)], [h.u[0] * Math.cos(am), h.u[1] * Math.cos(am), Math.sin(am)], ink);
  }
  ringFace(R * 0.56, R * 0.6, 0.03);
  // 棒：中心から r0〜r1、幅 w の板（面から dd）
  const bar = (ang, r0, r1, w, dd) => {
    const cA = Math.cos(ang), sA = Math.sin(ang), cB = -sA, sB = cA;
    const Q = (r, o) => [at(R + r * cA + o * cB, dd), cz + r * sA + o * sB];
    m.quad([Q(r0, -w / 2), Q(r1, -w / 2), Q(r1, w / 2), Q(r0, w / 2)], N, ink);
  };
  for (let k = 0; k < 12; k++) bar(Math.PI / 2 - (k * Math.PI) / 6, R * 0.64, R * 0.84, k % 3 === 0 ? R * 0.1 : R * 0.05, 0.035);
  const hr = (cl.hour ?? 10) % 12, mi = cl.minute ?? 10;
  bar(Math.PI / 2 - ((hr + mi / 60) * Math.PI) / 6, -R * 0.08, R * 0.5, R * 0.07, 0.05);
  bar(Math.PI / 2 - (mi * Math.PI) / 30, -R * 0.1, R * 0.8, R * 0.045, 0.06);
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * 2 * Math.PI, a1 = ((i + 1) / 12) * 2 * Math.PI;
    m.quad([P(0, a0, 0.065), P(R * 0.07, a0, 0.065), P(R * 0.07, a1, 0.065), P(0, a1, 0.065)], N, ink);
  }
}

// 丸窓（round）：両端の 2 点と bottom・top の四角に内接する円。ガラス（下は暗く上は明るい）の円と、輪の枠（前の面・内と外の見込み）
function addRoundWindow(m, w, host, g0, look) {
  const { a, u, n, L } = host;
  const N = [n[0], n[1], 0];
  const z0 = g0 + w.bottom;
  const z1 = g0 + w.top;
  const R = Math.min(L, z1 - z0) / 2;
  const cs = L / 2;
  const cz = (z0 + z1) / 2;
  const at = (s, d) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d];
  const P = (r, ang, d) => [at(cs + r * Math.cos(ang), d), cz + r * Math.sin(ang)];
  const [lo, hi] = look.glass;
  const lo2 = mix(lo, hi, 0.3);
  const gc = (z) => mix(lo2, hi, Math.min(1, Math.max(0, (z - cz + R) / (2 * R))));
  const fr = Math.max(WIN_FRAME, R * 0.12);
  const col = w.frame === "light" ? look.frame : look.mullion;
  const d1 = WIN_OFF + WIN_DEPTH;
  const SEG = 32;
  for (let i = 0; i < SEG; i++) {
    const a0 = (i / SEG) * 2 * Math.PI;
    const a1 = ((i + 1) / SEG) * 2 * Math.PI;
    const am = (a0 + a1) / 2;
    const c0 = [at(cs, WIN_OFF), cz];
    const g0p = P(R - fr, a0, WIN_OFF);
    const g1p = P(R - fr, a1, WIN_OFF);
    m.quadColors([c0, g0p, g1p, c0], N, [gc(cz), gc(g0p[1]), gc(g1p[1]), gc(cz)]);
    // 輪の前の面
    m.quad([P(R - fr, a0, d1), P(R, a0, d1), P(R, a1, d1), P(R - fr, a1, d1)], N, col);
    // 内の見込み（円の中心へ向く）と外の見込み（外へ向く）
    const rad = [u[0] * Math.cos(am), u[1] * Math.cos(am), Math.sin(am)];
    m.quad([P(R - fr, a0, WIN_OFF), P(R - fr, a1, WIN_OFF), P(R - fr, a1, d1), P(R - fr, a0, d1)], rad.map((v) => -v), col);
    m.quad([P(R, a1, WIN_OFF), P(R, a0, WIN_OFF), P(R, a0, d1), P(R, a1, d1)], rad, col);
  }
}

// 上の端が斜めの窓（top2）：ガラス（下は暗く上は明るい）と、まわりの枠・縦の桟（panes）・横の桟（rows。上の端より下のところだけ）
function addSlantWindow(m, w, host, g0, look) {
  const { a, u, n, L } = host;
  const N = [n[0], n[1], 0];
  const at = (s, d) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d];
  const z0 = g0 + w.bottom;
  const zt = (s) => g0 + w.top + ((w.top2 - w.top) * s) / L;
  const [lo, hi] = look.glass;
  const lo2 = mix(lo, hi, 0.3);
  const hmax = Math.max(w.top, w.top2) - w.bottom || 1;
  const gc = (z) => mix(lo2, hi, Math.min(1, Math.max(0, (z - z0) / hmax)));
  const A = at(0, WIN_OFF);
  const B = at(L, WIN_OFF);
  m.quadColors([[A, z0], [B, z0], [B, zt(L)], [A, zt(0)]], N, [lo2, lo2, gc(zt(L)), gc(zt(0))]);
  const fr = WIN_FRAME;
  const col = w.frame === "light" ? look.frame : look.mullion;
  const d1 = WIN_OFF + WIN_DEPTH;
  // 前の面だけの細い板（s0〜s1、下 b・上は bt(s)）
  const strip = (s0, s1, b0, b1, t0, t1) => {
    m.quad([[at(s0, d1), b0], [at(s1, d1), b1], [at(s1, d1), t1], [at(s0, d1), t0]], N, col);
  };
  strip(0, L, z0, z0, z0 + fr, z0 + fr);
  strip(0, L, zt(0) - fr, zt(L) - fr, zt(0), zt(L));
  strip(0, fr, z0, z0, zt(0), zt(fr));
  strip(L - fr, L, z0, z0, zt(L - fr), zt(L));
  const panes = w.panes || 1;
  for (let i = 1; i < panes; i++) {
    const sv = (L * i) / panes;
    strip(sv - fr / 2, sv + fr / 2, z0, z0, zt(sv - fr / 2), zt(sv + fr / 2));
  }
  for (const r of w.rows || []) {
    const zr = g0 + r;
    // 上の端が横の桟より高いところ（s の範囲）
    const t0 = w.top2 === w.top ? 0 : Math.min(L, Math.max(0, ((zr + fr / 2 - g0 - w.top) / (w.top2 - w.top)) * L));
    const [s0, s1] = w.top2 > w.top ? [t0, L] : [0, t0 || L];
    if (s1 - s0 > 0.05) strip(s0, s1, zr - fr / 2, zr - fr / 2, zr + fr / 2, zr + fr / 2);
  }
}

// 筒（vaults）：上が平らで下が半円。軸の折れ線に沿って、折れ目は留め継ぎ（断面は二等分の面に）。丸い面はステンレス（横を向くところは
// 空を映して明るく、下を向くところは暗く）で、パネルの目地（丸みに沿って VAULT_ARC m ごと・軸に沿って VAULT_PANEL m ごと）。
// 両端の面（D の形）と、その窓（glass：端の面の上から下へ [上の端, 下の端] m。まわりから VAULT_INSET 内側）、端の面の下の格子の台（balcony）
const VAULT_SEG = 28; // 半円の分割
const VAULT_ARC = 0.95;
const VAULT_PANEL = 1.6;
const VAULT_INSET = 0.45;
function addVault(m, v, g0, look) {
  const P = v.coords.map(toXY);
  const n = P.length;
  const R = v.width / 2;
  const zt = g0 + v.top;
  const U = [];
  for (let i = 0; i + 1 < n; i++) {
    const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
    if (L < 1e-6) return;
    U.push([(P[i + 1][0] - P[i][0]) / L, (P[i + 1][1] - P[i][1]) / L]);
  }
  // 点ごとの横（左）の向き：折れ目は前後の左の向きの二等分を cos(半角) で割った長さ（留め継ぎ）
  const lat = P.map((_, i) => {
    const la = [-U[Math.max(0, i - 1)][1], U[Math.max(0, i - 1)][0]];
    const lb = [-U[Math.min(n - 2, i)][1], U[Math.min(n - 2, i)][0]];
    const s = [la[0] + lb[0], la[1] + lb[1]];
    const sl = Math.hypot(s[0], s[1]) || 1;
    const c = Math.max(0.3, (s[0] * la[0] + s[1] * la[1]) / sl);
    return [s[0] / sl / c, s[1] / sl / c];
  });
  const prof = Array.from({ length: VAULT_SEG + 1 }, (_, k) => (Math.PI * k) / VAULT_SEG);
  const pt = (i, x) => [P[i][0] + lat[i][0] * x, P[i][1] + lat[i][1] * x];
  const shine = (a) => mix(look.steelLo, look.steelHi, Math.pow(Math.abs(Math.cos(a)), 0.8));
  const tri4 = (p, ns, cs) => [0, 1, 2, 0, 2, 3].forEach((k) => m.vert(p[k][0], p[k][1], ns[k], cs[k]));
  // 丸い面（区間ごと。法線は区間の左の向きと断面の角から）
  for (let i = 0; i + 1 < n; i++) {
    const l = [-U[i][1], U[i][0]];
    const nrm = (a) => [l[0] * Math.cos(a), l[1] * Math.cos(a), -Math.sin(a)];
    for (let k = 0; k < VAULT_SEG; k++) {
      const [a0, a1] = [prof[k], prof[k + 1]];
      const z0 = zt - R * Math.sin(a0);
      const z1 = zt - R * Math.sin(a1);
      tri4([[pt(i, R * Math.cos(a0)), z0], [pt(i + 1, R * Math.cos(a0)), z0], [pt(i + 1, R * Math.cos(a1)), z1], [pt(i, R * Math.cos(a1)), z1]],
        [nrm(a0), nrm(a0), nrm(a1), nrm(a1)], [shine(a0), shine(a0), shine(a1), shine(a1)]);
    }
  }
  // 上の平らな面
  const top = [...P.map((_, i) => pt(i, R)), ...P.map((_, i) => pt(i, -R)).reverse()];
  m.polygon([top], zt, [0, 0, 1], look.vaultTop);
  // パネルの目地：丸みに沿う線（軸に平行）と、軸に直角の輪。面から少し外に
  // 目地は実物（数 mm）より太く：細いと遠くで画素より細くなり、交わるところだけ点々に見える
  const JW = 0.07;
  const OFF = 0.04;
  const arcN = Math.round((Math.PI * R) / VAULT_ARC);
  for (let i = 0; i + 1 < n; i++) {
    const l = [-U[i][1], U[i][0]];
    for (let j = 1; j < arcN; j++) {
      const a = (Math.PI * j) / arcN;
      const da = JW / 2 / R;
      const rr = R + OFF;
      const q = (ii, aa) => [pt(ii, rr * Math.cos(aa)), zt - rr * Math.sin(aa)];
      m.quad([q(i, a - da), q(i + 1, a - da), q(i + 1, a + da), q(i, a + da)], [l[0] * Math.cos(a), l[1] * Math.cos(a), -Math.sin(a)], look.steelLine);
    }
    // 軸に直角の輪：区間の長さを VAULT_PANEL に近い長さで等分（折れ目と両端は除く）
    const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
    const K = Math.max(1, Math.round(L / VAULT_PANEL));
    for (let j = 1; j < K; j++) {
      const c = [P[i][0] + U[i][0] * ((L * j) / K), P[i][1] + U[i][1] * ((L * j) / K)];
      for (let k = 0; k < VAULT_SEG; k++) {
        const [a0, a1] = [prof[k], prof[k + 1]];
        const rr = R + OFF;
        const q = (a, sg) => [[c[0] + l[0] * rr * Math.cos(a) + U[i][0] * sg * JW / 2, c[1] + l[1] * rr * Math.cos(a) + U[i][1] * sg * JW / 2], zt - rr * Math.sin(a)];
        const am = (a0 + a1) / 2;
        m.quad([q(a0, -1), q(a0, 1), q(a1, 1), q(a1, -1)], [l[0] * Math.cos(am), l[1] * Math.cos(am), -Math.sin(am)], look.steelLine);
      }
    }
  }
  // 両端の面（D の形）：上の辺のまん中からの扇
  [0, n - 1].forEach((i, e) => {
    const out = e === 0 ? [-U[0][0], -U[0][1]] : U[n - 2];
    const l = [-out[1], out[0]];
    const N = [out[0], out[1], 0];
    const at = (x, d, o = 0) => [P[i][0] + lat[i][0] * x + out[0] * o, P[i][1] + lat[i][1] * x + out[1] * o];
    const c0 = [at(0, 0), zt];
    for (let k = 0; k < VAULT_SEG; k++) {
      const [a0, a1] = [prof[k], prof[k + 1]];
      [c0, [at(R * Math.cos(a0)), zt - R * Math.sin(a0)], [at(R * Math.cos(a1)), zt - R * Math.sin(a1)]].forEach((p) => m.vert(p[0], p[1], N, look.vaultEnd));
    }
    // 窓：上の端 ga・下の端 gb（深さ）。上の端は水平で、まわりから VAULT_INSET 内側の半円まで。下の端は、帯なら水平（両わきは
    // 半円に沿う）、レンズ（lens）なら上の端の両はしと、まん中の gb を通る弧（凸なので扇で）
    const g = v.glass?.[e];
    if (g) {
      const Ri = R - VAULT_INSET;
      const ga = Math.min(g.top, Ri - 0.2);
      const gb = Math.min(g.bottom, Ri);
      const X = (d) => Math.sqrt(Math.max(0, Ri * Ri - d * d));
      const w = X(ga);
      const rho = (w * w + (gb - ga) ** 2) / (2 * (gb - ga));
      const dBot = (x) => (g.lens ? gb - rho + Math.sqrt(Math.max(0, rho * rho - x * x)) : Math.min(gb, Math.sqrt(Math.max(0, Ri * Ri - x * x))));
      // 下の端を右の上の角（x = w）から左の上の角へ（x は左が +）。帯は平らになるところ（±X(gb)）も点に。最後の点から最初の点へが上の端
      const ARC = 24;
      const xsB = Array.from({ length: ARC + 1 }, (_, k) => w - (2 * w * k) / ARC);
      if (!g.lens) xsB.push(X(gb), -X(gb));
      const ring = [...new Set(xsB)].sort((p, q) => q - p).map((x) => [x, dBot(x)]);
      const OFFW = 0.03;
      const [lo, hi] = look.glass;
      const gcol = (d) => mix(mix(lo, hi, 0.3), hi, Math.min(1, Math.max(0, (gb - d) / Math.max(0.5, gb - ga))));
      const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length;
      const cd = ring.reduce((s, p) => s + p[1], 0) / ring.length;
      for (let k = 0; k < ring.length; k++) {
        const p = ring[k];
        const q = ring[(k + 1) % ring.length];
        [[cx, cd], p, q].forEach(([x, d]) => m.vert(at(x, d, OFFW), zt - d, N, gcol(d)));
      }
      // 枠（まわり）と縦の桟（1.4m ほどごと）
      const FW = 0.08;
      for (let k = 0; k < ring.length; k++) {
        const p = ring[k];
        const q = ring[(k + 1) % ring.length];
        const dx = q[0] - p[0];
        const dd = q[1] - p[1];
        const ll = Math.hypot(dx, dd);
        if (ll < 1e-6) continue;
        // 窓の中へ向く横のずれ（面の上で）
        const ix = (-dd / ll) * FW;
        const id = (dx / ll) * FW;
        const s = (cx - p[0]) * ix + (cd - p[1]) * id > 0 ? 1 : -1;
        m.quad([[at(p[0], p[1], OFFW + 0.02), zt - p[1]], [at(q[0], q[1], OFFW + 0.02), zt - q[1]], [at(q[0] + ix * s, q[1] + id * s, OFFW + 0.02), zt - q[1] - id * s], [at(p[0] + ix * s, p[1] + id * s, OFFW + 0.02), zt - p[1] - id * s]], N, look.mullion);
      }
      const KM = g.panes || Math.max(1, Math.round((2 * w) / 1.4));
      for (let j = 1; j < KM; j++) {
        const x = -w + (2 * w * j) / KM;
        const db = dBot(x);
        if (db - ga < 0.1) continue;
        m.quad([[at(x - 0.03, 0, OFFW + 0.02), zt - db], [at(x + 0.03, 0, OFFW + 0.02), zt - db], [at(x + 0.03, 0, OFFW + 0.02), zt - ga], [at(x - 0.03, 0, OFFW + 0.02), zt - ga]], N, look.mullion);
      }
    }
    // 格子の床の台（端の面の下に吊る）：床・3 方の手すり（上と中の横棒・柱）・吊り棒
    const bc = v.balcony;
    if (bc && bc.end === e) {
      const zf = g0 + bc.z;
      const corner = (x, o) => at(x, 0, o);
      const T = 0.12;
      const fl = [corner(bc.from, 0.05), corner(bc.to, 0.05), corner(bc.to, bc.depth), corner(bc.from, bc.depth)];
      m.prism([fl[0], fl[3]], [fl[1], fl[2]], [zf - T, zf - T], [zf, zf], { top: look.grating, side: look.grating, bottom: look.grating }, { bottom: true });
      const rail = (p, q, z0, z1) => {
        const dx = q[0] - p[0];
        const dy = q[1] - p[1];
        const ll = Math.hypot(dx, dy) || 1;
        const w = [(-dy / ll) * 0.03, (dx / ll) * 0.03];
        m.prism([[p[0] + w[0], p[1] + w[1]], [q[0] + w[0], q[1] + w[1]]], [[p[0] - w[0], p[1] - w[1]], [q[0] - w[0], q[1] - w[1]]], [z0, z0], [z1, z1], { top: look.frameSteel, side: look.frameSteel });
      };
      const sides = [[fl[1], fl[2]], [fl[2], fl[3]], [fl[3], fl[0]]];
      for (const [p, q] of sides) {
        rail(p, q, zf + 1.05, zf + 1.1);
        rail(p, q, zf + 0.53, zf + 0.57);
        const ll = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const K = Math.max(1, Math.round(ll / 1.2));
        for (let j = 0; j <= K; j++) {
          const c = [p[0] + ((q[0] - p[0]) * j) / K, p[1] + ((q[1] - p[1]) * j) / K];
          m.prism([[c[0] - 0.03, c[1]], [c[0] + 0.03, c[1]]], [[c[0] - 0.03, c[1] + 0.06], [c[0] + 0.03, c[1] + 0.06]], [zf, zf], [zf + 1.1, zf + 1.1], { top: look.frameSteel, side: look.frameSteel });
        }
      }
      // 吊り棒：外の角から、端の面の丸みの少し上へ
      for (const x of [bc.from, bc.to]) {
        const dEdge = Math.sqrt(Math.max(0, R * R - x * x));
        const hz = zt - dEdge + 0.4;
        if (hz <= zf + 1.1) continue;
        const p0 = corner(x, bc.depth);
        const p1 = corner(x, 0.02);
        const steps = 6;
        for (let j = 0; j < steps; j++) {
          const t0 = j / steps;
          const t1 = (j + 1) / steps;
          const a0 = [p0[0] + (p1[0] - p0[0]) * t0, p0[1] + (p1[1] - p0[1]) * t0];
          const a1 = [p0[0] + (p1[0] - p0[0]) * t1, p0[1] + (p1[1] - p0[1]) * t1];
          const za = zf + 1.1 + (hz - zf - 1.1) * t0;
          const zb = zf + 1.1 + (hz - zf - 1.1) * t1;
          rail(a0, a1, za - 0.03, zb + 0.03);
        }
      }
    }
  });
}

// 鉄骨の外階段（frame）：角と辺（3m ほどごと）の柱、踊り場の高さ（levels）ごとのまわりの梁と手すりと、長い向きの両端の踊り場の床、
// そのあいだを行き来する段の板（幅の半分ずつ、上りの向きを踊り場ごとに入れかえる）
function addFrame(m, f, ring, g0, bot, look) {
  const col = { top: look.frameSteel, side: look.frameSteel, bottom: look.frameSteel };
  const H = f.height;
  const post = (p, z0, z1, w = 0.14) => m.prism([[p[0] - w / 2, p[1] - w / 2], [p[0] + w / 2, p[1] - w / 2]], [[p[0] - w / 2, p[1] + w / 2], [p[0] + w / 2, p[1] + w / 2]], [z0, z0], [z1, z1], col);
  const beam = (p, q, z0, z1, w = 0.08) => {
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const ll = Math.hypot(dx, dy) || 1;
    const o = [(-dy / ll) * (w / 2), (dx / ll) * (w / 2)];
    m.prism([[p[0] + o[0], p[1] + o[1]], [q[0] + o[0], q[1] + o[1]]], [[p[0] - o[0], p[1] - o[1]], [q[0] - o[0], q[1] - o[1]]], [z0, z0], [z1, z1], col);
  };
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const K = Math.max(1, Math.round(L / 3));
    for (let j = 0; j < K; j++) post([a[0] + ((b[0] - a[0]) * j) / K, a[1] + ((b[1] - a[1]) * j) / K], bot, g0 + H);
    for (const z of [...(f.levels || []), H]) {
      beam(a, b, g0 + z - 0.25, g0 + z, 0.12);
      if (z < H - 0.5) beam(a, b, g0 + z + 1.0, g0 + z + 1.06, 0.05);
    }
  });
  // 長い向き：いちばん長い辺。両端の踊り場は、その向きの両はしから 1.6m
  let best = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > Math.hypot(ring[(best + 1) % ring.length][0] - ring[best][0], ring[(best + 1) % ring.length][1] - ring[best][1])) best = i;
  });
  const A = ring[best];
  const B = ring[(best + 1) % ring.length];
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const u = [(B[0] - A[0]) / len, (B[1] - A[1]) / len];
  const ss = ring.map((p) => (p[0] - A[0]) * u[0] + (p[1] - A[1]) * u[1]);
  const ts = ring.map((p) => (p[0] - A[0]) * -u[1] + (p[1] - A[1]) * u[0]);
  const [s0, s1] = [Math.min(...ss), Math.max(...ss)];
  const [t0, t1] = [Math.min(...ts), Math.max(...ts)];
  const at = (s, t) => [A[0] + u[0] * s - u[1] * t, A[1] + u[1] * s + u[0] * t];
  const LAND = Math.min(1.6, (s1 - s0) / 4);
  const zs = [0, ...(f.levels || [])];
  const slab = (sa, sb, ta, tb, za, zb, T = 0.15) => m.prism([at(sa, ta), at(sb, ta)], [at(sa, tb), at(sb, tb)], [za - T, zb - T], [za, zb], { top: look.frameSteel, side: look.frameSteel, bottom: look.frameSteel }, { bottom: true });
  // 階ごとに 2 本の流れ：s0 の端の踊り場（その階）から s1 の端の中間の踊り場へ（幅の片側）、そこから上の階の s0 の端へ（もう片側）
  const tm = (t0 + t1) / 2;
  for (let k = 1; k < zs.length; k++) {
    const zm = (zs[k - 1] + zs[k]) / 2;
    slab(s1 - LAND, s1, t0, t1, g0 + zm, g0 + zm);
    slab(s0, s0 + LAND, t0, t1, g0 + zs[k], g0 + zs[k]);
    slab(s0 + LAND, s1 - LAND, t0, tm, g0 + zs[k - 1] + 0.02, g0 + zm, 0.2);
    slab(s0 + LAND, s1 - LAND, tm, t1, g0 + zs[k], g0 + zm, 0.2);
  }
}

// 階段：段ごとの箱（段の下の地面より下から段の上まで）を m に、手すりを rm に
export const stairsColorKey = (f) => (f.material === "wood" ? "stairsWood" : f.material === "stone" ? "stairsStone" : f.material === "brick" ? "stairsBrick" : f.material === "oak" ? "stairsOak" : f.material === "granite" ? "stairsGranite" : f.material === "nonslip" ? "stairsConcrete" : f.material === "checker" ? "stairsChecker" : "stairs");
const NOSE_TREAD = 0.045; // オークの段の鼻のステンレスの帯：踏面のふちからの奥行き（m）
const NOSE_DROP = 0.035; // 同じく蹴上げの上の端から下へ（m）
// 御影石・すべり止めの段の鼻の 2 本の線（踏面のふちからの奥行き [始め, 終わり] m。2026-11-16、動画 IMG_1382 の西8号館・西1号館の前の階段）
const NONSLIP_LINES = [[0.025, 0.045], [0.065, 0.085]];
const LAWN_STRIPS = [[.002,.039],[.046,.083],[.090,.127]];
// 市松のタイルの段（checker。2026-11-17、西1号館の前の階段：動画 IMG_1382 の灰色と白の 0.15m 角のタイル）：踏面の上に濃い灰色のタイルを
// 互い違いに（段ごとに 1 つずらす）。踊り場（flat）は濃・中の灰色をまぜる（位置で決まる：濃 3 割・中 3 割、残りは明るい下地の色）。
// a・b は左の線の t0・t1、c・d は右の線の t1・t0（踏面の四角）。目地のすき間（6mm）を残す
const CHECKER = 0.15;
function checkerTop(m, a, b, c, d, z, k, flat, col) {
  const W = Math.hypot(d[0] - a[0], d[1] - a[1]);
  const D = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (!(W > 0.05) || !(D > 0.05)) return;
  const nw = Math.max(1, Math.round(W / (col.size || CHECKER)));
  const nd = Math.max(1, Math.round(D / (col.size || CHECKER)));
  const P = (u, v) => [0, 1].map((e) => a[e] * (1 - u) * (1 - v) + d[e] * u * (1 - v) + c[e] * u * v + b[e] * (1 - u) * v);
  const gu = 0.006 / W;
  const gv = 0.006 / D;
  const zt = z + 0.003;
  for (let i = 0; i < nw; i++) {
    for (let j = 0; j < nd; j++) {
      let cc = null;
      if (flat || col.base) {
        const h = (Math.imul(i + 31, 73856093) ^ Math.imul(j + 17 + k * 101, 19349663)) >>> 0;
        const v = ((h ^ (h >>> 13)) >>> 0) % 1000 / 1000;
        cc = v < 0.3 ? col.dark : v < 0.6 ? col.mid : col.base;
      } else if ((i + j + k) % 2 === 0) cc = col.dark;
      if (!cc) continue;
      const u0 = i / nw + gu, u1 = (i + 1) / nw - gu, v0 = j / nd + gv, v1 = (j + 1) / nd - gv;
      m.quad([[P(u0, v0), zt], [P(u1, v0), zt], [P(u1, v1), zt], [P(u0, v1), zt]], [0, 0, 1], cc);
    }
  }
}
function addCastLogEdge(m, left, right, top, rise, color) {
  const width = Math.hypot(right[0]-left[0], right[1]-left[1]);
  if (width < .3) return;
  const radius = Math.min(.094, rise * .53);
  const normal = [(right[1]-left[1])/width, (left[0]-right[0])/width];
  const at = (t, offset, z) => [left[0]+(right[0]-left[0])*t+normal[0]*offset, left[1]+(right[1]-left[1])*t+normal[1]*offset, z];
  const centre = top - radius + .012;
  addLimb(m, at(.018,.013,centre), at(.982,.013,centre), radius, radius, color, 14);
  // Cast-in bark is shallow and irregular. Follow the curvature of the exposed half of the log.
  const seed = top * 5.73;
  for (let k=0; k<8; k++) {
    const relief = mix(color, k%3 ? [.22,.21,.18,1] : [.65,.63,.56,1], k%3 ? .22 : .29);
    let previous;
    for (let j=0; j<=13; j++) {
      const t=.025+.95*j/13, angle=-1.0+k*.31+.052*Math.sin(seed+k*2.6+j*.91);
      const p=at(t,.013+(radius+.002)*Math.cos(angle),centre+(radius+.002)*Math.sin(angle));
      if (previous) addLimb(m,previous,p,.0035,.0055,relief,4);
      previous=p;
    }
  }
  for (const t of [.01,.99]) {
    const stake = at(t,-.07,top+.055);
    addLimb(m, [stake[0],stake[1],top-rise-.03], stake, .081, .079, color, 10);
    const cap = Array.from({length:10}, (_,i) => [stake[0]+.079*Math.cos(i*Math.PI/5),stake[1]+.079*Math.sin(i*Math.PI/5)]);
    m.polygon([cap], stake[2], [0,0,1], color);
  }
}

function addStairs(m, rm, sl, groundAt, cols, tint, finishes, highlight) {
  const f = sl.f;
  if(f.labFlight)return labTreads(m,sl,sl.treads || stairSteps(sl.prof,f.riser,sl.cum));
  if(f.threeTreads)return threeTreads(m,sl.treads || stairSteps(sl.prof,f.riser,sl.cum));
  if(f.libraryStair)return entranceStair(m,sl,sl.treads || stairSteps(sl.prof,f.riser,sl.cum));
  const mosaic = f.material === "clayMosaic";
  const castLog = f.material === "castLog";
  const lawnSteps=f.promenadeTread==="lawn";
  const west=f.westChecks ? {dark:tint(rgba("#585654")),pale:tint(rgba("#b5aca1")),grout:tint(rgba("#353030"))} : null;
  const c = f.longWestStair ? tint(rgba("#b8b4a9")) : f.westEightSteps ? tint(rgba("#d7c6bf")) : west ? tint(rgba("#bdbbb1")) : f.avenueSteps ? tint(rgba("#79766e")) :
    f.promenadeTread ? tint(rgba(lawnSteps ? "#5b534c" : "#746b60")) :
    castLog ? mix(tint(rgba(cols.concrete)), tint(rgba(cols.taupe)), .37) : tint(rgba(mosaic ? "#a39485" : cols[stairsColorKey(f)]));
  const noseC = f.wellFlight ? nosing : f.material === "oak" ? tint(rgba(cols.stairsNose)) : null; // 段の鼻のステンレスの帯の色（オークだけ）
  const riserC = f.longWestStair ? tint(rgba("#767168")) : f.westEightSteps ? tint(rgba("#885f59")) : f.avenueSteps ? tint(rgba("#342f2a")) :
    f.material === "granite" ? tint(rgba(cols.stairsGraniteRiser)) : f.material === "checker" ? tint(rgba(cols.stairsCheckerRiser)) : c; // 御影石：蹴上げは赤茶（踏面は桃色がかった灰色）
  const chk = west ? {dark:west.dark,mid:tint(rgba("#908d87"))} :
    mosaic ? {size:.105, dark:tint(rgba("#967357")), mid:tint(rgba("#c09873")), base:tint(rgba("#c6ae8c"))} :
    f.material === "checker" ? { dark: tint(rgba(cols.stairsCheckerDark)), mid: tint(rgba(cols.stairsCheckerMid)) } : null;
  const lineC = f.longWestStair ? tint(rgba("#eeeadd")) : f.westEightSteps ? tint(rgba("#eaded4")) : lawnSteps ? tint(rgba("#d1cec0")) :
    f.material === "granite" || f.material === "nonslip" ? tint(rgba(cols.stairsLine)) : null;
  const L = offsetLine(sl.xy, sl.hwv.map((h, i) => sl.cv[i] + h));
  const R = offsetLine(sl.xy, sl.hwv.map((h, i) => sl.cv[i] - h));
  let castTop;
  if (castLog || f.avenueSteps || f.longWestStair) {
    const key = "paving/roughStone", uv = pavingUV("roughStone", 7.7);
    if (!finishes.has(key)) finishes.set(key, []);
    castTop = face => {
      finishes.get(key).push({ face, uvCorners: face.map(([p]) => uv(toLngLat(p))), highlight: c });
      return true;
    };
  }
  // 明かり取りの大階段は、地下の流れと踊り場だけ溝の入った板張り。既存の段と同じ面に貼る。
  const treadTops = f.wellFlight ? null : f.treadFinishes?.map((finish, i) => {
    if (!finish) return null;
    const angle = Math.atan2(R[i][1] - L[i][1], R[i][0] - L[i][0]) * 180 / Math.PI;
    const uv = floorUV(finish, [angle, 0.14]);
    if (!finishes.has(finish)) finishes.set(finish, []);
    return face => {
      finishes.get(finish).push({ area: [[face.map(([p]) => p)]], z: face[0][1], uv, highlight });
      return true;
    };
  });
  const at = (line, i, t) => [line[i][0] + (line[i + 1][0] - line[i][0]) * t, line[i][1] + (line[i + 1][1] - line[i][1]) * t];
  const steps = sl.treads || stairSteps(sl.prof, f.riser, sl.cum);
  steps.forEach((st, k) => {
    if (f.wingLanding && k===0) return; // the wing's continuous planks cover the top tread
    const i = st.seg;
    const len = sl.cum[i + 1] - sl.cum[i];
    const t0 = (st.s0 - sl.cum[i]) / len;
    const t1 = (st.s1 - sl.cum[i]) / len;
    // 段の下の地面より下から。まわりより高い段（下は元の地面のまま）は、その下の地面まで下ろす（壁がなくても浮かない）
    const foot = [at(L, i, t0), at(L, i, t1), at(R, i, t0), at(R, i, t1)].map((q) => groundAt(toLngLat(q))).filter(Number.isFinite);
    const base = f.fanOverhang ? st.top-.345 :
      Math.min(lerpAlong(sl.under.s, sl.under.e, st.s0) - 0.5, lerpAlong(sl.under.s, sl.under.e, st.s1) - 0.5, ...foot.map((g) => g - 0.3));
    const wellTop = i===0 ? [.689,.659,.602,63/255] : planks;
    if (lawnSteps) {
      // Recessed support and a thin projecting nosing, with a visible
      // shadow line at each corner (IMG_0727 35.93).
      const side = tint(rgba("#353231")), low=st.top-.066;
      const inboard=([x,y],[u,v])=>[x+.056*(u-x),y+.056*(v-y)];
      const a=at(L,i,t0), b=at(L,i,t1-.072/len), c0=at(R,i,t0), d=at(R,i,t1-.072/len);
      m.prism([inboard(a,c0),inboard(b,d)], [inboard(c0,a),inboard(d,b)],
        [base,base],[low,low],{top:side,side});
      m.prism([a,at(L,i,t1)],[c0,at(R,i,t1)],[low,low],[st.top,st.top],{top:c,side:riserC});
    } else m.prism([at(L, i, t0), at(L, i, t1)], [at(R, i, t0), at(R, i, t1)], [base, base], [st.top, st.top], f.wellFlight ? { top: wellTop, side: wellTop } : { top: c, side: riserC }, { topFace: treadTops?.[i] || castTop });
    if(f.westEightSteps)eightStoneJoint(m,at(L,i,t0),at(L,i,t1),at(R,i,t1),at(R,i,t0),st.top);
    if(f.avenueSteps && k+1<steps.length){
      // IMG_1392 8.867 / 11.823. The dark risers meet the stone
      // treads at an occluded corner. Keep the front edge unstriped.
      const near=at(L,i,t1-.047/len),far=at(R,i,t1-.047/len);
      const z=st.top+.002;
      m.quad([[near,z],[far,z],[at(R,i,t1),z],[at(L,i,t1),z]],[0,0,1],tint(rgba("#534e45")));
    }
    if(f.id==="i1-entry-steps"){
      const a=at(L,i,t0),b=at(R,i,t0),c=at(R,i,t1),d=at(L,i,t1);
      const pt=(u,v)=>[[0,1].map(k=>(1-u)*(a[k]+(d[k]-a[k])*v)+u*(b[k]+(c[k]-b[k])*v)),st.top+.006];
      // Granite uses its own finish on the visible faces. The dark
      // anti-slip strip, joints and base keep the stair's timed colour.
      const joint=tint(rgba(cols.stairsStone).map((v,i)=>i===3?v:v*.53));
      const slab=[.781,.77,.752,I1_STONE];
      // The top step has a central joint and three visible on each side
      // on i1ent1. Eight stones across 11.4 m, same pitch as the finish.
      const count=8;
      const rise=st.top-(steps[k-1]?.top??sl.prof.e[0]);
      for(let j=0;j<count;j++){
        const l=j/count+.00026, r=(j+1)/count-.00026;
        m.quad([pt(l,.02),pt(r,.02),pt(r,1),pt(l,1)],[0,0,1],slab);
        if(rise>.05){
          const low=u=>{const [xy,z]=pt(u,-.006);return [xy,z-rise]};
          m.quad([low(l),low(r),pt(r,-.006),pt(l,-.006)],null,slab);
        }
      }
      if(rise>.05){
        const lip=.011/(st.s1-st.s0);
        m.quad([pt(0,0),pt(1,0),pt(1,lip),pt(0,lip)],[0,0,1],joint);
      }
    }
    if (castLog && !st.flat) {
      const up = sl.prof.e[i + 1] > sl.prof.e[i], t = up ? t0 : t1;
      const a = at(up ? L : R,i,t), b = at(up ? R : L,i,t);
      const adjacent = steps[k+(up?-1:1)]?.top ?? sl.prof.e[up?i:i+1];
      if (st.top > adjacent+.012) addCastLogEdge(m, a,b,st.top,st.top-adjacent,c);
    }
    if (chk) checkerTop(m, at(L, i, t0), at(L, i, t1), at(R, i, t1), at(R, i, t0), st.top, k, !!st.flat, chk);
    if(west && !st.flat){
      const up=sl.prof.e[i+1]>sl.prof.e[i],t=up?t0:t1;
      const low=steps[k+(up?-1:1)]?.top ?? sl.prof.e[up?i:i+1];
      checkRiser(m,at(up?L:R,i,t),at(up?R:L,i,t),st.top,low,k,west);
    }
    if (mosaic) {
      const previous = k ? steps[k-1].top : sl.prof.e[0], next = k+1<steps.length ? steps[k+1].top : sl.prof.e.at(-1);
      for (const [t,lower,sign] of [[t0,previous,-1],[t1,next,1]]) {
        if (st.top-lower<.015) continue;
        const a=at(L,i,t), b=at(R,i,t), w=Math.hypot(b[0]-a[0],b[1]-a[1]), count=Math.max(1,Math.round(w/chk.size));
        const n=[sign*(a[1]-b[1])/w,sign*(b[0]-a[0])/w,0];
        const p=u=>[a[0]+u*(b[0]-a[0])+.003*n[0],a[1]+u*(b[1]-a[1])+.003*n[1]];
        for (let j=0;j<count;j++) {
          const l=p((j+.028)/count), r=p((j+.972)/count);
          m.quad([[l,lower+.005],[r,lower+.005],[r,st.top-.006],[l,st.top-.006]],n,[chk.dark,chk.base,chk.mid][(j*j+k+j)%3]);
        }
      }
    }
    if (!noseC && !lineC) return;
    // 段の鼻（高い側の踏面のふち）に、踏面のふちと蹴上げの上を包むステンレスの帯（蹴上げの面から 4mm 出す。踏面の上 6mm）。
    // 階段の両端で、上の地面（下りの始まり・上りの終わり）のふちにも
    const pe = sl.prof.e;
    const prevTop = k > 0 ? steps[k - 1].top : pe[0];
    const nextTop = k < steps.length - 1 ? steps[k + 1].top : pe[pe.length - 1];
    const ends = []; // [端の t, 帯が伸びる t の向き, 高さ]
    if (nextTop < st.top - 0.02) ends.push([t1, -1, st.top]);
    if (prevTop < st.top - 0.02) ends.push([t0, 1, st.top]);
    if (k === 0 && pe[0] > st.top + 0.02) ends.push([t0, -1, pe[0]]);
    if (k === steps.length - 1 && pe[pe.length - 1] > st.top + 0.02) ends.push([t1, 1, pe[pe.length - 1]]);
    for (const [te, dir, z] of ends) {
      if (noseC) {
        const ta = te + (dir * NOSE_TREAD) / len, tb = te - (dir * 0.004) / len;
        const [u0, u1] = ta < tb ? [ta, tb] : [tb, ta];
        m.prism([at(L, i, u0), at(L, i, u1)], [at(R, i, u0), at(R, i, u1)], [z - NOSE_DROP, z - NOSE_DROP], [z + 0.006, z + 0.006], { top: noseC, side: noseC });
      }
      if (lineC) {
        // 踏面の上に 4mm 出した細い帯 2 本（段の両わきから 5cm 内）
        for (const [d0, d1] of lawnSteps ? LAWN_STRIPS : NONSLIP_LINES) {
          const ta = te + (dir * d0) / len, tb = te + (dir * d1) / len;
          const [u0, u1] = ta < tb ? [ta, tb] : [tb, ta];
          const inL = (u) => { const a = at(L, i, u), b = at(R, i, u), w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(0.45, 0.05 / w); return [[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], [b[0] - (b[0] - a[0]) * k, b[1] - (b[1] - a[1]) * k]]; };
          const [la0, ra0] = inL(u0), [la1, ra1] = inL(u1);
          m.prism([la0, la1], [ra0, ra1], [z + 0.001, z + 0.001], [z + 0.004, z + 0.004], { top: lineC, side: lineC });
        }
      }
    }
  });
  // 手すり：位置ごとに、足もとの線から 0.85〜0.95m の横の棒と、1.2m おきの支柱（板にすると段が隠れる）。
  // 位置 r は段の幅に対する割合（0 が左の端、1 が右の端）。段の上なら足もとは段の角をなぞる線、土台の上なら壁の上（斜面なら路肩）
  if (f.wellFlight) outdoorRail(m,sl);
  if(f.longWestStair)longStairRail(rm,sl);
  const rails = f.longWestStair ? [] : f.rails || [];
  const fences = f.fences || [];
  if (f.avenueSteps && rails.length===1 && rails[0]===.5 && !fences.length)
    return workshopHandrail(rm,sl,addTube);
  if (!rails.length && !fences.length) return;
  const rc = tint(rgba(cols.railing));
  const { pts, s } = densify(sl.xy, 0.5);
  const { hw, hb, c: cs } = halfWidths(sl, s);
  const ramp = s.map((v) => lerpAlong(sl.prof.s, sl.prof.e, v));
  const nose = ramp.map((v) => v + sl.rise);
  const feet = {}; // 土台の上の足もと（左右それぞれ）
  const footOnBase = (sg) => {
    if (!feet[sg]) {
      const out = sl.wt > 0 ? outerGround(groundAt, pts, cs, hb, sg) : null;
      feet[sg] = ramp.map((v, i) => (!out ? v - sl.rise - 0.02 : Number.isFinite(out[i]) ? Math.max(v, out[i]) + 0.05 : v));
    }
    return feet[sg];
  };
  const len = sl.cum[sl.cum.length - 1];
  // railsFlight（2026-11-16）：手すりは流れ（段の区間）だけに、流れの端から 0.15m 内まで（踊り場・上下の平らなところには立てない）
  const runs = f.railsFlight ? sl.cum.slice(0, -1).map((c0, i) => (f.flat?.[i] ? null : [c0 + 0.15, sl.cum[i + 1] - 0.15])).filter((q) => q && q[1] - q[0] > 0.3) : [[0, len]];
  const cutRun = (arr, r0, r1) => { const out = [lerpAlong(s, arr, r0)]; s.forEach((v, i) => { if (v > r0 + 1e-6 && v < r1 - 1e-6) out.push(arr[i]); }); out.push(lerpAlong(s, arr, r1)); return out; };
  rails.forEach((r) => {
    const onSteps = (r >= 0 && r <= 1) || !(sl.wt > 0 || sl.side > 0); // 壁も路肩もなければ段のふち
    // 中心線から左へ（m）。幅が変わるところでは、同じ割合の位置
    const offAt = (h, b) => {
      const lim = (onSteps ? h : b) - 0.06;
      return Math.min(lim, Math.max(-lim, h * (1 - 2 * r)));
    };
    const o = hw.map((h, i) => cs[i] + offAt(h, hb[i]));
    const foot = onSteps ? nose : footOnBase(r < 0 ? 1 : -1);
    for (const [r0, r1] of runs) {
    const xs = cutRun(pts.map((p) => p[0]), r0, r1), ys = cutRun(pts.map((p) => p[1]), r0, r1), P = xs.map((x, i) => [x, ys[i]]);
    const O = cutRun(o, r0, r1), FT = cutRun(foot, r0, r1);
    rm.prism(...band(P, O.map((v) => v + 0.03), O.map((v) => v - 0.03)), FT.map((v) => v + 0.85), FT.map((v) => v + 0.95), { top: rc, side: rc });
    for (let k = 0, n = Math.max(1, Math.round((r1 - r0) / 1.2)); k <= n; k++) {
      const sv = r0 + ((r1 - r0) * k) / n;
      const i = Math.min(sl.xy.length - 2, Math.max(0, sl.cum.findIndex((c) => c >= sv) - 1));
      const a = sl.xy[i];
      const b = sl.xy[i + 1];
      const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const t = (sv - sl.cum[i]) / dl;
      const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const u = [(b[0] - a[0]) / dl, (b[1] - a[1]) / dl];
      const post = [[p[0] - u[0] * 0.03, p[1] - u[1] * 0.03], [p[0] + u[0] * 0.03, p[1] + u[1] * 0.03]];
      const z1 = lerpAlong(s, foot, sv) + 0.95;
      const z0 = foot === nose ? z1 - 0.95 - sl.rise : z1 - 0.95; // 段の上の支柱は坂の面から（段の箱に刺さる）
      const ov = lerpAlong(sl.cum, sl.cv, sv) + offAt(lerpAlong(sl.cum, sl.hwv, sv), lerpAlong(sl.cum, sl.hbv, sv));
      rm.prism(...band(post, ov + 0.03, ov - 0.03), [z0, z0], [z1, z1], { top: rc, side: rc });
    }
    }
  });
  // 縦の格子の手すり（fences。2026-11-16、動画 IMG_1382 の西1号館の前の階段・西8号館の入口の階段のステンレスの柵）：位置 r は rails と同じ割合
  // （段の上の帯の中だけ）。段の角をなぞる線から 1.1m の上の手すり（丸く 6cm）、0.1m の下の横の棒、0.12m おきの縦の棒、2m おきの柱
  fences.forEach((r) => {
    const off = (h) => { const lim = h - 0.05; return Math.min(lim, Math.max(-lim, h * (1 - 2 * r))); };
    const o = hw.map((h, i) => cs[i] + off(h));
    const line = offsetLine(pts, o);
    rm.prism(...band(pts, o.map((v) => v + 0.03), o.map((v) => v - 0.03)), nose.map((v) => v + 1.04), nose.map((v) => v + 1.1), { top: rc, side: rc });
    rm.prism(...band(pts, o.map((v) => v + 0.012), o.map((v) => v - 0.012)), nose.map((v) => v + 0.08), nose.map((v) => v + 0.11), { top: rc, side: rc });
    for (let i = 0; i + 1 < line.length; i++) {
      const p = line[i], q = line[i + 1];
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (L < 1e-3) continue;
      const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
      const nn = [-u[1], u[0]];
      const k = Math.max(1, Math.round(L / 0.12));
      for (let j = 0; j < k; j++) {
        const sv = (L * (j + 0.5)) / k;
        const A = [p[0] + u[0] * (sv - 0.009), p[1] + u[1] * (sv - 0.009)], B = [p[0] + u[0] * (sv + 0.009), p[1] + u[1] * (sv + 0.009)];
        const z = nose[i] + ((nose[i + 1] - nose[i]) * sv) / L;
        rm.quad([[A, z + 0.08], [B, z + 0.08], [B, z + 1.05], [A, z + 1.05]], [nn[0], nn[1], 0], rc);
      }
    }
    const len2 = s[s.length - 1];
    for (let k = 0, n = Math.max(1, Math.round(len2 / 2)); k <= n; k++) {
      const sv = (len2 * k) / n;
      const j = Math.min(line.length - 2, Math.max(0, s.findIndex((v) => v >= sv) - 1));
      const t = (sv - s[j]) / ((s[j + 1] - s[j]) || 1);
      const p = [line[j][0] + (line[j + 1][0] - line[j][0]) * t, line[j][1] + (line[j + 1][1] - line[j][1]) * t];
      const z = nose[j] + (nose[j + 1] - nose[j]) * t;
      solidPoly(rm, [[p[0] - 0.025, p[1] - 0.025], [p[0] + 0.025, p[1] - 0.025], [p[0] + 0.025, p[1] + 0.025], [p[0] - 0.025, p[1] + 0.025]], z - sl.rise, z + 1.1, rc, rc);
    }
  });
}

/**
 * @param features   構造物（normalizeFeature 済み）
 * @param ctx        { groundAt, slopes（dem.slopes：坂道・階段）, terraces（dem.terraces：平地）, ceilings（通り抜けの天井 [{ rings: lng/lat, z }]）, pal, dark, selectedId, accent,
 *                    bldColor（建物＝地図の建物の置きかえの色：f → "#rrggbb"。なければ pal.bld）, clip（polygon-clipping。建物のくり抜きに使う）,
 *                    tone（時刻の見え方の色：(昼の色, 夜の色) → いまの色。なければ dark で昼か夜） }
 * @returns          { pos, nrm, col, count, thin（階段の手すり。同じ形の三角形の並び）, glass（ガラスの手すりの板。半透明で重ねる） }
 */
// 照明のある屋内の形：同じ Mesh に書くが、面の向きを上へ寄せる（光を上から受ける＝明るく、むらなく。くり抜きの lit と同じ）
const litNormal = (n) => { const v = [n[0] * 0.45, n[1] * 0.45, n[2] * 0.45 + 0.89]; const l = Math.hypot(...v) || 1; return v.map((k) => k / l); };
function indoorMesh(m) {
  const mi = Object.create(m);
  mi.vert = (xy, z, n, c) => m.vert(xy, z, litNormal(n), c);
  return mi;
}

// 同じ素材の床をまとめて描く。UV は床だけに持たせ、壁や家具の頂点バッファは増やさない。
function buildFloorFinishes(finishes) {
  const mesh = new Mesh();
  const surface = Object.create(mesh);
  const uv = [], batches = [], rainBoards = [];
  for (const [finish, regions] of finishes) {
    const first = mesh.s.n;
    for (const region of regions) {
      if (region.face) {
        mesh.quad(region.face, region.normal, region.highlight);
        if (region.uvCorners) {
          for (const i of [0,1,2,0,2,3]) uv.push(...region.uvCorners[i]);
          continue;
        }
        const [u0, v0, u1, v1] = region.uvRect || [0, 0, 1, 1];
        uv.push(u0, v1, u1, v1, u1, v0, u0, v1, u1, v0, u0, v0);
        continue;
      }
      surface.vert = (p, z, n, c) => {
        mesh.vert(p, z, n, c);
        const pair=region.uv(p);
        uv.push(...pair);
        // Share the clipped top triangles, including the open grass joints.
        // Negative pitch is a raised stone surface, without plank seams.
        if (region.rainPitch) rainBoards.push(p[0],p[1],z,pair[0],pair[1],region.rainPitch,
          finish==="deckTimber" ? 1 : 0);
      };
      for (const poly of region.area) surface.polygon(poly, region.z, region.normal || [0, 0, 1], region.highlight);
    }
    if (mesh.s.n > first) batches.push({ finish, first, count: mesh.s.n - first,
      ...(finish==="speckle" && finishes.supperSurvey ? {supperSurvey:true}:null) });
  }
  if (finishes.seatTops) rainBoards.push(...finishes.seatTops);
  if (finishes.hollows) rainBoards.push(...finishes.hollows);
  return { ...mesh.result(), uv: new Float32Array(uv), batches,
    rainBoards:rainBoards.length ? new Float32Array(rainBoards) : null };
}

// digs は詳細モードで地下の階の下を掘ったもの（dem.digs）
// Daylight entering the deep, open-ended passage beside the photo booth. The
// four existing slab corners set the aperture; the stairs rise out of its shade.
function pilotisDaylight(features, groundAt) {
  const roof=features.find(f=>f.id==="c1-corr-2f");
  if (!roof || roof.coords.length!==4) return null;
  const pts=roof.coords.map(toXY).sort((a,b)=>b[0]-a[0]);
  const middle=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const front=middle(pts[0],pts[1]), back=middle(pts[2],pts[3]);
  const depth=Math.hypot(back[0]-front[0],back[1]-front[1]);
  const halfWidth=Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1])/2;
  const head=groundAt(roof.groundRef||roof.coords[0])+roof.base;
  if (!Number.isFinite(head) || depth<1) return null;
  const dx=(back[0]-front[0])/depth,dy=(back[1]-front[1])/depth;
  const minX=Math.min(...pts.map(p=>p[0]))-.5,maxX=front[0]+1;
  return ([x,y],z)=>{
    if (z>head+.07 || z<head-4.3 || x<minX || x>maxX) return 1;
    const a=x-front[0], b=y-front[1], d=a*dx+b*dy, side=Math.abs(a*dy-b*dx);
    if(side>halfWidth+.10 || d<-.25 || d>depth+.1) return 1;
    return 1-.69*Math.min(1,Math.max(0,(d+.25)/3.5))*Math.min(1,(halfWidth+.10-side)/.14);
  };
}

// inside（2026-11-26。スマホで歩いていると、しばらくして落ちた）：中（階 floor の中身）を描く建物（host の id の Set）。null は全部（PC）。
//   描かない建物の階も features に入れたままにする：殻（detailShell）の形は階を見て決まる（となりの殻との壁・屋根の下の天井・地下の階）ので、
//   どの建物の中を描くかで外の形が変わらないように。
// A room-only rebuild discards the exterior. It needs the terrace walls
// solely when a line of clear glass could mask a second layer of indoor
// glazing. Test the real wall endpoints (including edits beyond a slab)
// against both the inner loop and the mitred outside corners. A nearby
// terrace, a synthetic entrance or another host keeps the complete pass.
export function roomTerracesDetached(features,inside,terraces){
  if(!inside?.size || [...inside].some(id=>id!=="hon-block-24" &&
    id!=="hon-lect-core" && id!=="k70-body"))return false;
  const glass=[];
  for(const tr of terraces){
    if(tr.side>0 || !tr.f.faces?.some(clearGlassFace))continue;
    const ring=tr.ring;
    if(!ring?.length)return false;
    const corners=offsetRingBy(ring,ring.map(()=>WALL_T));
    const bounds=ringBoxOf([...ring,...corners]);
    if(!bounds.every(Number.isFinite))return false;
    glass.push(bounds);
  }
  if(!glass.length)return true;
  // Covers unmitred edges, the 25 cm lateral match and 5 cm end tolerance.
  const pad=WALL_T+.5;
  for(const f of features){
    if(f.type!=="floor" || !inside.has(f.host))continue;
    if(f.courtEntry || f.id==="i3-1f")return false;
    let l=Infinity,b=Infinity,r=-Infinity,t=-Infinity;
    for(const w of f.walls||[])for(const ll of w.coords){
      const [x,y]=toXY(ll);
      l=Math.min(l,x);b=Math.min(b,y);
      r=Math.max(r,x);t=Math.max(t,y);
    }
    if(glass.some(([x,y,X,Y])=>l<=X+pad && r>=x-pad && b<=Y+pad && t>=y-pad))return false;
  }
  return true;
}

// onlyInside：inside の建物の中だけを作る（外の建物・地面・壁・平地などは作らない）。中を描かない形（inside が空の Set）にこれを足すと、
//   inside で作った形と同じ三角形になる。スマホは近くの建物が変わるたびに、キャンパス全体（1 回 120〜150 MB）でなくこれだけを作り直す
export function buildMesh(features, { groundAt, slopes = [], terraces = [], ceilings = [], digs = [], pal, dark, selectedId = null, accent = "#28c868", bldColor = null, clip = null, tone = null, trees = true, plantings = true, town = false, inside = null, onlyInside = false }) {
  const hallDeck=prepareHonkanRoofs(features);
  features=features.map(hallDeck);
  const passages=features.filter(f=>f.type==="passage");
  // いくつもの建物にまたがる階（hostRefs。2026-11-15 本館）の殻どうしが接する面：外がとなりの殻の中なら、となりの屋根の高さまでは
  // 描かない。隣棟が始まる点と終わる点で外壁を分割し、各区間で隣の屋根から上を残す。
  const peerOf = new Map();
  for (const fl of features) {
    if (fl.type !== "floor" || !(fl.hostRefs?.length > 1)) continue;
    for (const h of fl.hostRefs) {
      if (!peerOf.has(h.id)) peerOf.set(h.id, new Map());
      for (const o of fl.hostRefs) if (o.id !== h.id) peerOf.get(h.id).set(o.id, hallDeck(o));
    }
  }
  const peerRing = new Map();
  // 殻の屋根の上に別の建物の階の床がのるところ（西5号館：1 階の殻の屋根 33.3 の上に 2 階の床、2 階の殻の屋根 38.3 の上に 3 階の床。2026-11-15）：
  // [{ ring, zb（その床の下の面の標高） }]。その殻の屋根の下の天井は描かず、殻の階の壁・物は屋根の下の天井でなくその床の下の面で切る
  // （階段室で殻の天井が 2 階から 3 階への階段を横切っていた）。歩く当たり（campus3dWalk の sitOn）と同じ決まり：床の形の点のどれかが殻の中で、
  // そこの屋根と床の下の面が 0.1m 以内
  const sitOnMemo = new Map();
  const sitOnRings = (h) => {
    if (sitOnMemo.has(h.id)) return sitOnMemo.get(h.id);
    const out = [];
    const ring = (h.coords || []).map(toXY);
    const g0 = ring.length > 2 ? groundAt(h.groundRef || toLngLat(ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]))) : NaN;
    if (Number.isFinite(g0)) {
      const roof = buildingRoof(h);
      for (const fl of features) {
        if (fl.type !== "floor" || !fl.host || !(fl.coords?.length > 2) || floorHosts(fl).includes(h.id)) continue;
        const g = floorG0(fl, groundAt);
        if (!Number.isFinite(g)) continue;
        const r = fl.coords.map(toXY);
        const zb = g + fl.z - fl.slab;
        if (r.some((p) => pointInRing(p[0], p[1], ring) && Math.abs(zb - (g0 + roof.hAt(p))) < 0.1)) out.push({ ring: r, zb });
      }
    }
    sitOnMemo.set(h.id, out);
    return out;
  };
  // その殻の中のいちばん上の階の天井の標高（天井がなければ床から 3m）
  const shellTopCeil = (f) => {
    let top = -Infinity;
    for (const fl of features) {
      if (fl.type !== "floor" || !fl.host || !floorHosts(fl).includes(f.id)) continue;
      const g = floorG0(fl, groundAt);
      if (Number.isFinite(g)) top = Math.max(top, g + fl.z + (fl.ceiling?.z ?? 3));
    }
    return top;
  };
  const shellPeer = (f) => {
    const peers = peerOf.get(f.id);
    if (!peers?.size) return null;
    const g0 = floorG0(f, groundAt);
    const list = [...peers.values()].map((o) => {
      if (!peerRing.has(o.id)) {
        const ring = o.coords.map(toXY);
        const go = floorG0(o, groundAt);
        peerRing.set(o.id, { ring, box: ring.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [Infinity, Infinity, -Infinity, -Infinity]), roof: buildingRoof(o), go });
      }
      return peerRing.get(o.id);
    });
    return (a, b, n) => {
      // 座標は約 1cm 刻み。壁のすぐ外で判定し、幅が 4cm ほどの細い部品も拾う。
      const outside = p => [p[0] + n[0] * 0.015, p[1] + n[1] * 0.015];
      const p = outside(a), q = outside(b);
      const near = list.filter(({ box }) => Math.max(p[0], q[0]) >= box[0] && Math.min(p[0], q[0]) <= box[2] &&
        Math.max(p[1], q[1]) >= box[1] && Math.min(p[1], q[1]) <= box[3]);
      if (!near.length) return null;
      const cuts = [];
      for (const { ring } of near) {
        for (let i = 0; i < ring.length; i++) {
          const t = crossT(p, q, ring[i], ring[(i + 1) % ring.length]);
          if (t != null) cuts.push(t);
        }
      }
      const topAt = mid => {
        const o = outside(mid);
        let top = null;
        for (const pr of near) {
          if (!pointInRing(o[0], o[1], pr.ring)) continue;
          const z = pr.go + pr.roof.hAt(o) - g0;
          if (Number.isFinite(z) && (top == null || z > top)) top = z;
        }
        return top;
      };
      return { cuts, topAt };
    };
  };
  autoDoors = [];
  autoPsd = [];
  autoEsc = [];
  autoClocks = [];
  const daylight = pilotisDaylight(features, groundAt);
  // onlyInside：階より前の形（平地の壁・デッキ）は、建物の中に要る値（ガラスの面の線 glazed など）を同じに求めるためだけに作るので、
  // 頂点を残さない入れ物（SinkMesh）に書く。階の中は下で新しい入れ物に作る
  const MeshFor = onlyInside ? SinkMesh : Mesh;
  const m = new MeshFor(daylight);
  const finishes = new Map();
  const lightPlans = [];
  const bookRacks = [];
  const marketStock = marketStockCollection(worldOf);
  const thin = new MeshFor(); // 階段の手すり：奥行きを書かずに描く（ルートの線を支柱で途切れさせない）
  const glassy = new MeshFor(); // ガラスの手すりの板：ほかを描いたあとに半透明で重ねる（向こうの段や穴が透けて見える）
  const screen = new MeshFor(); // 穴あきの金属板（建物の panels の perforated）：ガラスより濃い半透明で重ねる
  const haze = new MeshFor(); // 金網の柵の網の面：ごく薄い半透明で重ねる（遠くで針金が見えなくても網の濃さが残る）
  const veil = new MeshFor(); // 詳細モードの建物の中の白い格子の手すり：半分ほど透ける
  const cull = new MeshFor(); // 詳細モードで歩いて見るときの建物の殻：外からは見えて、中からは見えない（裏の面を描かない）
  const portal = new MeshFor(); // 掘らない地下の階へのガラスの面：描く前にこの面の向こうの地形の奥行きを消す（色は描かない。addCovered）
  // tone（時刻の見え方：(昼の色, 夜の色) → いまの色）があれば、昼と夜の色からいまの色に
  const cols = tone ? Object.fromEntries(Object.keys(COLORS.light).map((k) => [k, tone(COLORS.light[k], COLORS.dark[k])])) : dark ? COLORS.dark : COLORS.light;
  const acc = rgba(accent);
  const nightDeck = tone ? 1 - rgba(tone("#ffffff", "#666666"))[0] : dark ? 0.6 : 0;
  const plazaLights = features.flatMap(f => (f.members || []).filter(p => p.kind === "downlight").map(p => toXY(p.coords[0])));
  const arcades = features.filter(f => f.type === "building" && f.soffit === "slotted" && f.base > 0).map(f => ({
    ring: f.coords.map(toXY), z: groundAt(f.groundRef || f.coords[0]) + f.base,
  }));
  const deckTint = (id) => id === selectedId ? [acc[0], acc[1], acc[2], 0.45] : [0, 0, 0, nightDeck];
  // 天井のある平地のふた（となりの平地のまぐさも、これで決まる）。壁・柵はふたの上ではふたの上から立てる（wallAt）
  const groundXY = (x, y) => groundAt(toLngLat([x, y]));
  if(town && !onlyInside) addTown(m,groundXY,Math.min(1,nightDeck/.6));
  const lids = new Map();
  terraces.forEach((tr) => {
    if (tr.f.ceiling > 0 && !(tr.side > 0)) {
      const lid = terraceLid(tr.f, tr.ring, tr.elev, groundXY);
      if (lid) lids.set(tr, lid);
    }
  });
  const wallAt = overLids(groundAt, [...lids.values()]);
  const detached = onlyInside && roomTerracesDetached(features, inside, terraces);
  const basementsCov = detached ? [] : basementRegions(features, { walk: true }); // 掘らない地下の階も含めた地下の階（天井のある平地の壁・建物の壁の下の端）
  // 建物の壁の下の端：天井のある平地のふた（と、そのまわり 1.2m：平地を焼き込んだ地面のにじみ）の上では地面をふたの高さとして読む
  // （附属図書館 1 階のロビーの角が入口の踊り場のにじみにかかり、ガラスの壁が地下 1 階まで下りていた。2026-11-13）
  const bldGround = lids.size ? overLids(groundAt, [...lids.values()].map((L) => ({ ...L, poly: offsetRingBy(L.poly, L.poly.map(() => 1.2)) }))) : groundAt;
  if (!onlyInside) features.forEach((f) => {
    const tint = f.id === selectedId ? (c) => mix(c, acc, 0.45) : (c) => c;
    if (f.id?.startsWith("oky-land-")) addNorthGarden(m,haze,f,groundXY,Math.min(1,nightDeck/.6),addTube);
    if (f.id?.startsWith("oky-rail-")) guideway(f,groundAt,m,Math.min(1,nightDeck/.6),addBeam);
    if(f.librarySpiral)return librarySpiral(m,haze,Math.min(1,nightDeck/.6),tint);
    if(f.libraryDisc)return libraryDisc(m,f,groundAt(f.groundRef),Math.min(1,nightDeck/.6),tint);
    if(f.libraryBank)return libraryBank(m,f.libraryBank,seeded(hashStr(f.id)),groundXY,f.coords);
    if(f.readingLight)return roofLight(m);
    if(f.patioItem)return patioFurniture(m,f,groundAt,Math.min(1,nightDeck/.6));
    if(f.patioPit)patioDetails(m,f,groundAt,Math.min(1,nightDeck/.6));
    if(f.patioRail || f.patioHardware || f.patioStones || f.patioPosts || f.patioWedge || f.patioCabinet || f.patioCone)
      return patioDetails(m,f,groundAt,Math.min(1,nightDeck/.6));
    if(f.readingCourt)readingSquare(m);
    if(f.libraryWest)libraryWest(m);
    if(f.junctionRail || f.junctionPart)return streetFitting(m,f,wallAt,finishes,Math.min(1,nightDeck/.6));
    if (f.w5Gabion || f.w5Guard || f.w5Post!=null || f.w5Beacon || f.w5Cover)plazaFixture(m,f);
    else if (f.type === "wall" && f.kind === "hedge") {
      if(f.wellBorder)rimGarden(m,seeded(hashStr(f.id)),tint);
      else if(f.libraryPlanting==="crest")libraryBank(m,"crest",seeded(hashStr(f.id)),groundXY,f.libraryRim);
      else if(f.libraryPlanting)libraryPlanting(m,seeded(hashStr(f.id)),tint);
      else if (plantings) addHedge(m, f, wallAt, tint(rgba(cols.hedge)));
    }
    else if (f.type === "wall" && f.kind === "fence") addFence(m, f, wallAt, tint(rgba(cols.railing)), f.railZ);
    else if (f.threeGuard) return; // South 3 uses the ramp grade at every handrail support.
    else if (f.northGuard) {
      const g0=groundAt(f.groundRef);
      if(Number.isFinite(g0))northLandingGuard(m,g0);
    }
    else if (f.laneGuard) laneGuard(m,f,wallAt,railGround,addTube);
    else if (f.westStairSide) westStairSide(m,f,addTube);
    else if (f.type === "wall" && f.kind === "rail") {
      if(!i1RampRail(m,f,Math.min(1,nightDeck/.6),addTube))addRail(m, f, wallAt,
        tint(f.stationRail?mix(rgba("#4d392e"),rgba("#261c19"),nightDeck/.6):rgba(cols.rail)));
    }
    else if (f.type === "wall" && f.kind === "bollards") {
      if (f.gateZ) gateSockets(m, addTube, f.coords.map(toXY), f, Math.min(1, nightDeck / .6));
      else addBollards(m, f, wallAt, tint(rgba(cols.steelHi)), tint(rgba(cols.steelLo)));
    }
    else if (f.libraryGuard) entranceGuard(m,glassy,f);
    else if (f.type === "wall" && f.kind === "glass") addGlassRail(m, f, wallAt, tint(rgba(cols.glassRail)), tint(rgba(cols.rail)), tint(rgba(cols.stone)), glassy);
    else if (f.type === "wall" && f.kind === "slant") addSlantFence(m, f, wallAt, tint(rgba(cols.rail)), tint(rgba(cols.stone)));
    else if (f.type === "wall" && f.kind === "xbrace") addCrossRail(m, f, wallAt, tint(rgba(f.paired && f.id!=="deck-xrail-ne-end" ?
      (dark?"#303439":"#696e71"):cols.xbrace)));
    else if (f.type === "wall" && f.kind === "chain") addWireFence(m, f, wallAt, tint(rgba(cols.chainFrame)), tint(rgba(cols.chainWire)), haze);
    else if (f.type === "wall" && f.kind === "mesh") {
      const frame = tint(rgba(cols.meshFrame)), wire = tint(rgba(cols.meshWire));
      const finish = color => f.coating === "white" ? mix(color, rgba("#e4e3d7"), .66) : color;
      addWireFence(m, f, wallAt, f.wellMesh?mix(frame,rgba("#918f89"),.51):finish(frame), finish(wire), haze);
    }
    else if (f.type === "wall" && f.kind === "bench") addBench(m, f, wallAt, tint(rgba(cols.benchWood)), finishes);
    else if (f.junctionMast) junctionSignal(m, f, groundAt, finishes, Math.min(1,nightDeck/.6));
    else if (f.type === "signal") addSignal(m, f, groundAt, cols, tint);
    else if ((f.id?.startsWith("ts-") || f.id?.startsWith("tsf-")) && addTokyuExterior(marketStock, f, groundAt, nightDeck > .3)) return;
    else if (f.type === "sign") addSign(m, f, groundAt, cols, tint, finishes, f.id === selectedId ? [acc[0], acc[1], acc[2], 0.45] : [0, 0, 0, 0], nightDeck > 0.3);
    else if (f.type === "wall") addWall(m, f, wallAt, tint(rgba(cols.wall)));
    else if (f.type === "bridge") addBridge(m, f, groundAt, pal, cols, tint, finishes, Math.min(1,nightDeck/.6));
    else if (f.type === "track") addTrack(m, f); // 駅の中の線路：レールとまくらぎ（campus3dInterior.js）
    else if (f.type === "tree") {
      if(f.approachBranch)cherryBed(f,toXY(f.coords[0]),groundAt(f.coords[0]),m,nightDeck);
      if(f.w5Pit!=null)plazaTreePit(m,f);
      if(f.vergePit)vergeRim(m,f,groundAt,tint(rgba("#5c5546")),tint(rgba("#322e26")));
      if (f.grate) addTreeGrate(m, f, groundAt, tint(rgba(cols.grating)), tint(rgba(cols.soil || "#645746")));
      if (trees) addTree(m, f, groundAt, cols, tint); // 木のレイヤー（campus3dVeg。季節・風）が描くときは描かない（trees: false）
    }
    else if (f.type === "surface" && f.plazaCourses) {
      drawPlazaCourses(m, f, groundAt, tint, nightDeck, plazaLights);
    }
    else if (f.type === "surface" && f.kind === "shrubs") {
      if (plantings) addShrubs(m, f, groundAt, cols, tint);
    }
    else if (f.type === "surface" && f.kind === "stones" && f.stoneSize) addCobbleBed(m, f, groundAt, cols, tint);
    // 建物を通る通り抜けも、くり抜き（地面から通り抜けの高さまで）として穴をあける
    else if (f.type === "road" && f.shoppingStreet) addShoppingStreet(marketStock, f, groundAt, features);
    else if (f.type === "building") {
      if(f.junctionPlate)return northPlate(m,f,groundAt,finishes,Math.min(1,nightDeck/.6));
      if(f.junctionPot)return northPot(m,f,groundAt,Math.min(1,nightDeck/.6));
      // 明かりのある店の中の物（indoor と glow）：昼の色のまま、光を受けない色（アルファ 0.5）で
      if ((f.id==="w6-mesh-s" || f.id==="w6-mesh-n") && f.groundRef && f.coords.length===4) {
        westSixScreen(m,screen,f,groundAt(f.groundRef),Math.min(1,nightDeck/.6));
        return;
      }
      if (f.sculpture) { addHisho(m, f, groundAt, tint); return; }
      if (f.streetFixture === "plazaDirectory") { drawPlazaDirectory(m, f, groundAt, tint); return; }
      if (f.streetFixture) {
        const [a, b, c, d] = f.coords.map(toXY);
        const center = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
        const ground = groundAt(f.groundRef || toLngLat(center));
        if(f.coopBooth&&Number.isFinite(ground))return coopBooth(m,ground);
        const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const width = Math.hypot(b[0] - a[0], b[1] - a[1]), depth = Math.hypot(d[0] - a[0], d[1] - a[1]);
        const enamel = ["#727e80", "#384854", "#718e95", "#a7aaa0", "#64504a"];
        const color = f.cycleColor || enamel[Math.abs(Math.round(center[0] * 7 + center[1] * 11)) % enamel.length];
        if(f.pointBasket && Number.isFinite(ground))deliveryPlate(m,ground,center,angle,width,f.height);
        if (Number.isFinite(ground)) marketStock.add("street/avenue/" + f.streetFixture, center, ground + (f.base || 0),
          angle, [width, depth, f.height - (f.base || 0)], [color, "#c0c4bd"]);
        return;
      }
      const shopLit = f.indoor && f.glow;
      const colsB = shopLit ? COLORS.light : cols;
      const tintB = shopLit ? (cc) => { const t = tint(cc); return [t[0], t[1], t[2], 0.5]; } : tint;
      const streetWall = f.shopfronts && addShoppingFronts(marketStock, f, groundAt);
      const finishB = (col, code) => shopLit || f.id===selectedId ? tintB(col) : withFinish(tintB(col),code);
      const plainWall=rgba(streetWall || (f.material ? colsB[MATERIAL_COLOR[f.material]] : bldColor ? bldColor(f) : pal?.bld || "#ffffff"));
      const isHall = f.id?.startsWith("hon-");
      const isPortico = f.id==="hon-porch";
      const silver = f.id==="hyaku-main" && !f.material && f.joints && f.vaults?.some(v=>v.width===10.64 && v.top===19.03);
      const c = isHall && f.material==="tile" ? finishB(mix(rgba("#f8eacf"),rgba("#544d40"),nightDeck/.6),IVORY)
        : silver ? finishB(plainWall,CENTENNIAL_METAL)
        : f.pointATile ? finishB(mix(rgba("#fffefa"),rgba("#65616a"),nightDeck/.6),IVORY)
        : f.bankSurvey ? tintB(mix(rgba("#f6f9fc"),rgba("#4e525f"),nightDeck/.6))
        : isPortico ? tintB(mix(rgba("#756d67"),rgba("#2d2724"),nightDeck/.6))
        : isHall && f.id.startsWith("hon-v-plamp-") ? [1,.732,.342,.5]
        : f.eastPair ? finishB(mix(rgba(f.eastPair==="one"?"#dcdedb":"#eaeae6"),rgba("#495157"),nightDeck/.6),f.eastPair==="one"?IVORY:CLADDING)
        : f.id?.startsWith("i3-") && f.material==="tile" ? finishB(plainWall,IVORY)
        : f.id?.startsWith("i1-") && f.material==="stone" ? finishB(mix(rgba("#f1dfcb"),rgba("#49454b"),nightDeck/.6),IVORY)
        : f.material==="brick" || f.material==="darkbrick" ? finishB(plainWall,BRICK)
        : f.material==="stone" || f.material==="tile" || f.material==="granite" ? finishB(plainWall,BLOCK) : tintB(plainWall);
      // 白い点の模様のガラス（glassFrit）は、白を混ぜて明るく
      const frit = (k, t) => (f.glassFrit ? mix(rgba(colsB[k]), rgba(colsB.fritWhite), t) : rgba(colsB[k]));
      const look = {
        staticPlanting: plantings, plazaLights,
        tactile: tintB(rgba(colsB.hazardYellow)),
        glass: [finishB(frit("glassLo", 0.45),GLAZING),finishB(frit("glassHi", 0.35),GLAZING)], mullion: tintB(rgba(colsB.mullion)), green: tintB(rgba(colsB.roofGreen)),
        eave: f.roof === "green" ? tintB(rgba(colsB.eaveDark)) : c, deck: tintB(rgba(colsB.roofDeck)), riser: tintB(rgba(colsB.roofRiser)),
        dark: finishB(rgba(colsB.winDark),GLAZING), reveal: tintB(rgba(colsB.winReveal)), grille: tintB(rgba(colsB.grille)), door: tintB(rgba(colsB.doorPanel)),
        frame: tintB(rgba(colsB.frame)), canopy: tintB(rgba(colsB.canopy)), canopyTop: tintB(rgba(colsB.canopyTop)),
        bronze: tintB(rgba(colsB.bronze)), blind: tintB(mix(rgba(colsB.beige), rgba(colsB.soffitWhite), 0.45)), blindLip: tintB(rgba(colsB.beige)),
        glassRoof: finishB(mix(rgba(colsB.glassLo), rgba(colsB.glassHi), 0.55),GLAZING), redRoof: tintB(rgba(colsB.redRoof)),
        steelHi: tintB(rgba(colsB.steelHi)), steelLo: tintB(rgba(colsB.steelLo)), steelLine: tintB(rgba(colsB.steelLine)), frameSteel: tintB(rgba(colsB.frameSteel)), grating: tintB(rgba(colsB.grating)),
        perforated: tintB(rgba(colsB.perforated)), dome: tintB(rgba(colsB.dome)), domeCurb: c, letter: tintB(rgba(colsB.letter)),
        solar: finishB(rgba(colsB.solar),SOLAR), solarLine: tintB(rgba(colsB.solarLine)), parapet: tintB(rgba(colsB.parapet)), fin: tintB(rgba(colsB.fin)), member: tintB(rgba(colsB.member)),
        memberIndoor: (() => { const t = tint(rgba(COLORS.light.member)); return [t[0], t[1], t[2], 0.5]; })(), // 屋内の白い鋼（明かりの中：昼の色のまま光を受けない。西5号館の食堂の斜めの柱）
        redPanel: tintB(rgba(colsB.redPanel)), redBrick: tintB(rgba(colsB.redBrick)), graniteDark: tintB(rgba(colsB.graniteDark)),
        frost: [tintB(rgba(colsB.frostLo)), tintB(rgba(colsB.frostHi))],
        trellis: tintB(rgba(colsB.trellis)), planter: tintB(rgba(colsB.planter)), vine: [tintB(rgba(colsB.vine1)), tintB(rgba(colsB.vine2)), tintB(rgba(colsB.vine3))],
        glazed: tintB(rgba(colsB.glazed)), glazedGray: tintB(rgba(colsB.glazedGray)), soffitWood: tintB(rgba(colsB.soffitWood)), soffitWhite: (() => { const sw = tintB(rgba(colsB.soffitWhite)); return [sw[0], sw[1], sw[2], 0.5]; })(), // 白い天井：光を受けない色（アルファ 0.5。下向きで暗くならない・夜はダウンライトで明るい）
        inner: f.inner ? tintB(rgba(colsB[MATERIAL_COLOR[f.inner]])) : null, // くり抜き（lit）の中の壁・天井の色
        screen, veil, // 穴あき板と濃色の透明ガラス
        glassy, clear: tintB(rgba(colsB.clearGlass)), // 透明なガラスの板（panels の clear）：ガラスの手すりと同じく半透明で重ねる
      };
      if(silver && look){
        look.steelLo=finishB(mix(rgba("#a8a5a0"),rgba("#202632"),nightDeck/.6),CENTENNIAL_METAL);
        look.steelHi=finishB(mix(rgba("#eceff2"),rgba("#59616b"),nightDeck/.6),CENTENNIAL_METAL);
      }
      if(f.bankSurvey || f.pointACorner)look.finishes=finishes;
      if (f.glassFrit || f.boardStyle==="openFrame" || f.junctionGlass) {
        look.curtain = look.glass.map(col=>f.id===selectedId?col:withFinish(col,f.glassFrit?FRIT:CURTAIN));
        if (f.glassFrit) {
          look.member = finishB(rgba(colsB.member),WHITE_METAL);
          look.fin = finishB(rgba(colsB.fin),WHITE_METAL);
        }
      }
      if (f.soffit === "slotted") {
        const [a, b] = f.coords.slice(0, 2).map(toXY);
        const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy) || 1;
        const ux = dx / length, uy = dy / length;
        const uv = ([x, y]) => [((x - a[0]) * ux + (y - a[1]) * uy) / 1.2, ((y - a[1]) * ux - (x - a[0]) * uy) / 0.32];
        const highlight = deckTint(f.id);
        if (!finishes.has("slottedSoffit")) finishes.set("slottedSoffit", []);
        look.soffitSurface = (area, z, normal) => finishes.get("slottedSoffit").push({ area, z, normal, uv, highlight });
      }
      const bond = WALL_BONDS[f.bond];
      look.districtNight = Math.min(1, nightDeck / .6);
      if(f.storeArcade||f.storePier!=null)look.storePrints=finishes;
      if (f.honRims) look.deck = tintB(deckMembrane(f,look.districtNight));
      if (isPortico) look.graniteDark = tintB(mix(rgba("#532e27"),rgba("#271918"),look.districtNight));
      if (bond && !f.storeSouthSide && !f.carves?.length && !f.shells?.length) {
        const [finish, repeatX, repeatZ] = bond;
        const highlight = deckTint(f.id);
        if (!finishes.has(finish)) finishes.set(finish, []);
        look.wallBond = { repeatX, repeatZ, addFace(face, normal, uvCorners) {
          let color = highlight;
          if (f.id !== selectedId && (finish === "ivoryStackTile" || finish === "sandStackTile")) {
            // 柱の表は空に開き、裏と袖壁は上階に覆われる。壁から外へ2か所で軒との重なりを測る。
            const [[a, lo], , [b, hi]] = face, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, z = (lo + hi) / 2;
            let shade = .035 * (1 - normal[1]);
            for (const reach of [.55, 2.20]) {
              if (arcades.some(roof => roof.z > z && roof.z - z < 12 &&
                  pointInRing(x + reach * normal[0], y + reach * normal[1], roof.ring))) shade += .115;
            }
            color = [0, 0, 0, 1 - (1 - highlight[3]) * (1 - shade)];
          }
          finishes.get(finish).push({ face, normal, uvCorners, highlight: color });
        } };
      }
      if (f.boardStyle === "openFrame") {
        const finish = "takiRoofDeck", highlight = deckTint(f.id);
        if (!finishes.has(finish)) finishes.set(finish, []);
        look.boardSurface = (area, z, normal, uv) => finishes.get(finish).push({ area, z, normal, uv, highlight });
        // IMG_0406 95.8 / 98.2 / 100.205 s. Light end grain and a
        // recessed charcoal gap under the timber instead of glazing.
        // The whole-tile offset selects the face in the same material.
        if(f.id==="bmvj4e1wfjq0s")look.boardEdge=(face,normal,uv,zt,i)=>{
          const row=256+(i%8)/8+.088;
          const uvCorners=face.map(([p,z])=>[uv(p)[0],row-(zt(p)-z)/1.16]);
          finishes.get(finish).push({face,normal,uvCorners,highlight});
        };
      }
      if (f.deckGrid || f.roof === "paving") {
        const finish = f.roof === "paving" ? "roofpaving" : f.deckFinish || "deckwood";
        const uv = floorUV(finish, f.deckGrid), highlight = deckTint(f.id);
        if (!finishes.has(finish)) finishes.set(finish, []);
        look.deckSurface = (area, z, normal) => finishes.get(finish).push({ area, uv, z, normal, highlight });
      }
      // 屋内に置いた小さなもの（indoor）：面の向きを上へ寄せて描く（照明のある屋内で、外の光の陰にしない）。
      // 詳細モードで歩いて見るときの殻（detailShell）は、中から見えない段に描き、屋根の下に天井と梁
      if (f.detailShell) {
        const under = basementRegions(features.filter((x) => x.type === "floor" && x.host && floorHosts(x).includes(f.id)));
        // 浮いた建物（base）：下の面（上向き・下向きとも）に開ける穴＝船底の下の階の天井の穴（階段の吹き抜け・エレベーター）と、base より上の
        // いちばん低い階の床の穴（2026-11-14 ユーザーの目印「ふさがってるよ」：1 階から 2 階への階段の上を船底の下の面がふさいでいた）
        let soffitTop = null;
        if (f.base > 0) {
          const fls = features.filter((x) => x.type === "floor" && x.host && floorHosts(x).includes(f.id));
          const lowest = fls.filter((x) => x.z >= f.base - 0.01).sort((a, b) => a.z - b.z)[0];
          const below = fls.filter((x) => x.ceiling && x.z < f.base - 0.01);
          if(f.libraryKeel){
            const ring=f.coords.map(toXY);
            const base=groundAt(f.groundRef || f.coords[0]);
            for(const h of below)if(h.libraryFoyer && !h.cut) {
              lobbyHead(m,h.coords.map(toXY),floorG0(h,groundAt)+h.z+h.ceiling.z,base,buildingSoffit(f,ring));
            }
          }
          soffitTop = [
            // The lobby has its own level ceiling. Clip the lower
            // inclined skin at the glazing, including the tiny return.
            ...below.filter(x=>x.libraryFoyer).map(x=>x.coords.map(toXY)),
            ...(lowest?.holes || []).map((h) => (h.coords || []).map(toXY)),
            ...below.flatMap((x) => [...(x.holes || []).filter((h) => h.ceil !== false), ...(x.ceiling.holes || [])].map((h) => (h.coords || []).map(toXY))),
          ];
        }
        addBuilding(cull, { ...f, carves: buildingOpenings(f, passages) }, groundAt, c, clip, { ...look, pane: glassy, under, soffitTop, peer: shellPeer(f) });
        // いくつもの建物にまたがる階の殻（本館）で、いちばん上の階の天井が屋根の 4m 内なら、屋根の下の天井は描かない（階の天井に隠れて
        // 見えない。三角形が増えるだけ。2026-11-15）
        if (!(peerOf.get(f.id)?.size && shellTopCeil(f) > groundAt(f.groundRef || toLngLat(f.coords.map(toXY)[0])) + buildingRoof(f).hAt(f.coords.map(toXY)[0]) - 4)) addRoofCeiling(cull, f, groundAt, tint, { ...shellCeiling(f, features, groundAt), skip: sitOnRings(f).map((o) => o.ring) });
      } else {
        // 地下の階（掘らない地下の階も）の上の壁は、外の地面の 0.3m 下から（1m 下まで下ろすと、附属図書館 1 階のロビーの壁が地下 1 階の
        // 天井の下へ板のように出ていた。2026-11-13。中の見える殻の under と同じ決まり）
        const shell = { ...f, carves: buildingOpenings(f, passages) };
        if (f.id === "k70-vault") shell.hallOpening = auditoriumOpening(f, features, toXY, pointInRing);
        addBuilding(f.indoor ? indoorMesh(m) : m, shell, bldGround, c, clip, basementsCov.length ? { ...(look || {}), under: basementsCov } : look);
      }
    }
  });
  const bldBots = detached || !terraces.length ? [] : features.filter((f) => f.type === "building" && f.coords.length >= 3).map((f) => {
    const ring = f.coords.map(toXY);
    const mean = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]);
    const gs = [groundAt(f.groundRef || toLngLat(mean)), ...ring.map((p) => groundAt(toLngLat(p)))].filter(Number.isFinite);
    return { ring, bot: gs.length ? Math.min(...gs) - 1 : Infinity };
  });
  // 天井のある平地の色（床は踊り場と同じ、ふたは地面に貼った路面の色。路面は光を当てずに描かれるので、上から光の当たるふたは少し暗く）
  const paints = features.filter((f) => f.type === "surface" && !f.terrainOnly && SURFACE_KINDS[f.kind]).map((f) => {
    const ring = f.coords.map(toXY);
    return { f, ring, box: [Math.min(...ring.map((q) => q[0])), Math.min(...ring.map((q) => q[1])), Math.max(...ring.map((q) => q[0])), Math.max(...ring.map((q) => q[1]))] };
  });
  const paintTone = (k) => rgba(tone ? tone(k.light, k.dark) : dark ? k.dark : k.light);
  const lit = (col) => [col[0] * 0.97, col[1] * 0.97, col[2] * 0.97, col[3]];
  const planks = paints.filter(s => !s.f.grade && s.f.boards && isDeckPlank(s.f.paving)).map(s => {
    const uv = deckUV(s.f.paving, s.f.boards);
    return { ...s, uv: p => uv(toLngLat(p)), color: paintTone(surfaceColor(s.f)) };
  });
  const layPaving = (p, area, z) => {
    const finish = p.finish || p.f.paving;
    if (!finishes.has(finish)) finishes.set(finish, []);
    let highlight = p.f.id === selectedId ? mix(p.color, acc, .45) : p.color;
    // Paving uses only RGB for its base tint. The spare fourth channel
    // carries contact-light groups for the South 4 frontage (1..9).
    if(p.f.storeContact)highlight=[...highlight.slice(0,3),p.f.storeContact/10];
    // 248 sits above the South 4 groups and below the ordinary opaque base tint.
    if(p.f.houseFrontage)highlight=[...highlight.slice(0,3),248/255];
    if(p.treeSeats)highlight=[...highlight.slice(0,3),242/255];
    if(p.f.id==="taki-patio-road" || p.f.id==="taki-patio-return")
      highlight=[...highlight.slice(0,3),231/255];
    if(finish==="paving/takiSetts" || finish==="paving/takiHerring")
      highlight=[...highlight.slice(0,3),(p.f.patioSeats?233:235)/255];
    const rainPitch=p.f?.lawnFlag ? -1 :
      p.f?.id?.startsWith("deck-") && isDeckPlank(finish) ? p.f.boards?.[0] : null;
    finishes.get(finish).push({ area, uv: p.uv, z, highlight, rainPitch });
  };
  const surveyed = features.filter(f => f.grade).map(preparePaving).filter(Boolean);
  const graded = surveyed.filter(p => !p.f.terrainOnly);
  if (!onlyInside) for (const { f, ring } of paints) {
    if(f.id==="elsi-asphalt-park"){
      const sides=[westCourtPaving(features.find(v=>v.id==="i3-main"),f,wallAt),
        eastCourtPaving(features.find(v=>v.id==="i2-main"),f,wallAt)];
      for(const road of sides)if(road){
        const uv=pavingUV(f.paving,f.pavingBearing??90);
        layPaving({f,finish:"paving/"+f.paving,color:paintTone(surfaceColor(f)),
          uv:p=>uv(toLngLat(p))},road.area,road.height);
      }
    }
    if(f.holdsWater && ring.length>2) {
      // The hollow is barely half a metre wide. Using the pavement
      // mask here would leave square, 12.5 cm steps along the water.
      const lip=ring.map(p=>wallAt(toLngLat(p)));
      if(lip.every(Number.isFinite)) {
        const water=finishes.hollows ||= [];
        const waterline=Math.max(...lip)+.008;
        // Both shallow footprints are star-shaped. Give every point on
        // the irregular rim a distance of one, so a receding waterline
        // follows the bank instead of cutting across the soil polygon.
        const N=ring.length, centre=[0,0];
        for(const [x,y] of ring){centre[0]+=x/N;centre[1]+=y/N;}
        for(let i=0;i<N;i++){
          water.push(...centre,waterline,0,0,-2,0);
          for(let j=i;j<=i+1;j++){
            const t=j*2*Math.PI/N;
            water.push(...ring[j%N],waterline,Math.cos(t),Math.sin(t),-2,0);
          }
        }
      }
    }
    if (!f.stoneLip) continue;
    const stones = f.stepping ? steppingStoneRings(ring, f.stepping) : [ring];
    const uv = pavingUV(f.paving, f.pavingBearing ?? 90), color = paintTone(surfaceColor(f));
    const edge = mix(color, paintTone({ light:"#363734", dark:"#20211f" }), .60);
    for (const stone of stones) {
      const base = stone.map(p => wallAt(toLngLat(p)));
      if (!base.every(Number.isFinite)) continue;
      const sign = ringArea(stone) >= 0 ? 1 : -1;
      stone.forEach((a,i) => {
        const j = (i+1)%stone.length, b = stone[j], dx = b[0]-a[0], dy = b[1]-a[1], len = Math.hypot(dx,dy) || 1;
        m.quad([[a,base[i]-.012],[b,base[j]-.012],[b,base[j]+f.stoneLip],[a,base[i]+f.stoneLip]], [sign*dy/len,-sign*dx/len,0], edge);
      });
      layPaving({f, finish:"paving/"+f.paving, color, uv:p=>uv(toLngLat(p))}, [[stone]], p=>wallAt(toLngLat(p))+f.stoneLip);
    }
  }
  // Road paint on a bridge belongs to the upper deck. A terrain grade here would also
  // raise the walking surface in the passage below. Only the renderer sees these faces.
  if (clip && !onlyInside) for (const {f,ring} of paints) {
    if (!f.pavingHost) continue;
    const deck = terraces.find(tr => tr.f.id === f.pavingHost);
    if (!deck || !Number.isFinite(deck.elev)) continue;
    for (const [outer] of clip.intersection([ring],[deck.ring])) {
      const coords = outer.slice(0,-1).map(toLngLat);
      const piece = preparePaving({...f,coords,grade:coords.map(() => deck.elev + (f.pavingLift ?? .015))});
      if (piece) graded.push(piece);
    }
  }
  const surveyGround = prepareSurveyGround(surveyed);
  if (!onlyInside) for (const { f, ring, box } of paints) {
    if (!f.roadInset) continue;
    const nearby = graded.filter(g => g.box[0] <= box[2] && g.box[2] >= box[0] && g.box[1] <= box[3] && g.box[3] >= box[1]);
    if (f.roadInset === "resurfacing" || f.roadInset === "oxideAsphalt" || f.roadInset === "borderCourse" || f.roadInset === "arcadeReturn") {
      // Terrain paint is hidden by a surveyed mesh. Clip the inlay onto each of its planes.
      if (!clip || !nearby.length) continue;
      const uv = pavingUV(f.paving, f.pavingBearing ?? 90);
      const paint = { f, finish: "paving/" + f.paving, color: paintTone(surfaceColor(f)), uv: p => uv(toLngLat(p)) };
      for (const g of nearby) for (const piece of g.pieces) {
        const area = clip.intersection([ring], [piece.ring]);
        if (area.length) layPaving(paint, area, p => piece.at(p) + .012);
      }
      continue;
    }
    const height = p => {
      let top = -Infinity;
      for (const g of nearby) {
        const z = g.heightAt(...p);
        if (z != null) top = Math.max(top,z);
      }
      return (Number.isFinite(top) ? top : wallAt(toLngLat(p)))+(f.channelLift||0);
    };
    if (!ring.every(p => Number.isFinite(height(p)))) continue;
    if (f.kerbRise) junctionKerb(m,ring,f.kerbRise,height,paintTone,f.paleStones,f.gateGrates && CENTENNIAL_METAL);
    else drawRoadHardware(m, ring, f.roadInset, height, paintTone);
  }
  if (!onlyInside) for (const g of graded) {
    const { f, ring } = g, color = paintTone(surfaceColor(f));
    // The same planes serve the pavement and the collision sampler.
    // On the W5 stairs red identifies the course and orientation.
    const stone=f.w5Stone && [.38+.09*f.w5Stone,.52,.494,147/255];
    const uv = f.paving && pavingUV(f.paving, f.boards?.[1] ?? f.pavingBearing ?? 90, f.boards?.[0]);
    const paint = { f, color, finish: isDeckPlank(f.paving) ? f.paving : "paving/" + f.paving, uv: uv && (p => uv(toLngLat(p))) };
    if(f.id==="stn-plaza" && f.paving==="stationSetts"){
      const stem=features.find(t=>t.stationCrown===1 && t.type==="tree");
      if(stem){
        paint.finish="paving/stationCourt";
        // Only fitted, unmoved seats produce the two contact shadows.
        paint.treeSeats=features.filter(t=>t.stationSeat).length===2;
        forecourtInlays(g,clip,layPaving,paintTone,stem);
      }
    }
    for (const piece of g.pieces) {
      if (stone) m.polygon([piece.ring],piece.at,[0,0,1],stone);
      else if(f.circleRamp)m.polygon([piece.ring],piece.at,[0,0,1],[.848,.829,.819,123/255]);
      else if(f.circleAsphalt)m.polygon([piece.ring],piece.at,[0,0,1],[.17,.157,.159,124/255]);
      else if (f.porchFloor) m.polygon([piece.ring],piece.at,[0,0,1],[.702,.693,.683,79/255]);
      else if (uv) layPaving(paint, [[piece.ring]], f.w5Wear ? p=>piece.at(p)+f.w5Wear : piece.at);
      else m.polygon([piece.ring], piece.at, [0, 0, 1], color);
    }
    if (uv) for (const band of westSixShoulder(g,groundAt,toLngLat)) {
      for (const piece of preparePaving(band).pieces) layPaving(paint, [[piece.ring]], piece.at);
    }
    if(f.porchFloor)porchGuides(m,graded,Math.min(1,nightDeck/.6));
    if (f.pavingHost) continue;
    const side = stone || (f.riserFinish === "castConcrete" ? [color[0]*.91,color[1]*.90,color[2]*.87,.5] : [color[0] * .64, color[1] * .64, color[2] * .64, 1]);
    const base = f.coords.map((p, i) => {
      const ground = groundAt(p);
      return Math.min(f.grade[i] - .25, Number.isFinite(ground) ? ground - .05 : Infinity);
    });
    const sign = ringArea(ring) > 0 ? 1 : -1;
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length, a = ring[i], b = ring[j];
      const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
      if (length > 0) m.quad([[a, base[i]], [b, base[j]], [b, f.grade[j]], [a, f.grade[i]]], [sign * dy / length, -sign * dx / length, 0], side);
    }
  }
  const deckTops = addDeckFloors(m, { terraces, slopes, planks, graded, features, clip, look: tone ? { tone } : dark, layPaving, onlyInside });
  // The terrain drops under the fascia. Replace just the horizontal face exposed there.
  const paintDeckCap = (face, fallback) => {
    const ring = face.map(([p]) => p), z = face[0][1];
    const x = ring.map(p => p[0]), y = ring.map(p => p[1]);
    const left = Math.min(...x), right = Math.max(...x), bottom = Math.min(...y), top = Math.max(...y);
    let remaining = [[ring]];
    const pieces = [];
    try {
      for (const p of planks) {
        if (right < p.box[0] || left > p.box[2] || top < p.box[1] || bottom > p.box[3]) continue;
        if (!pieces.length && ring.every(v => pointInRing(v[0], v[1], p.ring))) {
          pieces.push({ p, area: remaining }); remaining = []; break;
        }
        if (!clip) continue;
        const area = clip.intersection(remaining, [p.ring]);
        if (!area.length) continue;
        pieces.push({ p, area });
        remaining = clip.difference(remaining, [p.ring]);
        if (!remaining.length) break;
      }
    } catch { return false; }
    if (!pieces.length) return false;
    for (const { p, area } of pieces) layPaving(p, area, z);
    for (const pg of remaining) m.polygon(pg, z, [0, 0, 1], fallback);
    return true;
  };
  const paintAt = (p) => {
    let best = null;
    for (const s of paints) {
      if (p[0] < s.box[0] || p[0] > s.box[2] || p[1] < s.box[1] || p[1] > s.box[3]) continue;
      if (pointInRing(p[0], p[1], s.ring) && (!best || SURFACE_ORDER.indexOf(s.f.kind) > SURFACE_ORDER.indexOf(best.f.kind))) best = s;
    }
    return best ? lit(paintTone(surfaceColor(best.f))) : null;
  };
  const covered = {
    paveTunnel: (f, ring, z) => {
      const uv = pavingUV("asphalt", 90);
      layPaving({ f, finish: "paving/asphalt", color: paintTone(SURFACE_KINDS.road), uv: p => uv(toLngLat(p)) }, [[ring]], () => z);
    },
    centerLine: paintTone({ light: "#dbc16a", dark: "#8f793d" }),
    // 床：開いた口の前（口の外 0.6m）の床の色。階段・坂の上なら段の色、路面を貼ったところならその色
    floor: (ring, lid) => {
      const i = lid.walls.findIndex((w) => !w);
      if (i < 0) return rgba(cols.stairs);
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const sg = ringArea(ring) > 0 ? 1 : -1;
      const q = [(a[0] + b[0]) / 2 + ((b[1] - a[1]) / L) * sg * 0.6, (a[1] + b[1]) / 2 - ((b[0] - a[0]) / L) * sg * 0.6];
      const under = slopes.find((sl) => stripDistance(sl.xy, sl.cum, sl.hwv, q, sl.cv).D <= 0);
      if (under) return rgba(cols[under.f.type === "stairs" ? stairsColorKey(under.f) : "stairs"]);
      return paintAt(q) || rgba(cols.stairs);
    },
    ceiling: rgba(cols.ceiling),
    lid: (poly) => paintAt(poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0])) || (pal?.campus ? lit(rgba(pal.campus)) : lit(rgba(cols.wall))),
  };
  // 平地の壁の上の面の色（wallTop）：自動は点 p（壁の帯の外）の路面の色。路面がなければキャンパスの地面の色（pal.campus）
  const campusGround = pal?.campus ? lit(rgba(pal.campus)) : null;
  const topColor = (f, p) => (f.wallTop === "wall" ? null : f.wallTop ? lit(paintTone(SURFACE_KINDS[f.wallTop])) : paintAt(p) || campusGround);
  // 地下の階（中の見える建物）：平地の壁の外がここなら薄い壁、透明なガラスの面は半透明（glazed にその線。同じ線の建物の中のガラスの壁は描かない）
  const basements = detached ? [] : basementRegions(features);
  const drawnShells = new Set(features.filter(f => f.detailShell).map(f => f.id));
  const glazed = [];
  if (!detached) terraces.forEach((tr) => {
    if (tr.side > 0) return;
    // For floor-only jobs the sole surviving result of addTerraceWalls
    // is the clearGlassFace segments pushed to glazed. Keep the complete
    // terraces array for overlap and clipping in those faces.
    if (onlyInside && !tr.f.faces?.some(fc => clearGlassFace(fc))) return;
    const tint = tr.f.id === selectedId ? (c) => mix(c, acc, 0.45) : (c) => c;
    // 面の見た目（ガラス・れんが）と梁があれば、その色
    const look = tr.f.faces || tr.f.beams ? {
      glass: [tint(rgba(cols.glassLo)), tint(rgba(cols.glassHi))], frost: [tint(rgba(cols.frostLo)), tint(rgba(cols.frostHi))],
      door: tint(rgba(cols.doorGlass)), frame: tint(rgba(cols.frame)), brick: tint(rgba(cols.brick)), brickLine: tint(rgba(cols.brickLine)),
      deckFace: tint(rgba(cols.deckFace)), deckGap: tint(rgba(cols.deckGap)), deckPost: tint(rgba(cols.deckPost)), pane: glassy,
    } : null;
    // ウッドデッキの縁（faces の deck）がある平地は、壁の帯も木の縁の色（坂・段が横切るところの帯の端の面・角が白く見えないように。
    // 外の面は縁の板が覆う）
    const deckEdge = tr.f.faces?.some((fc) => fc?.deck);
    const concreteEdge = tr.f.id==="s2-walk" || tr.f.id==="se2-g";
    const edgeColor = concreteEdge ? mix(rgba(cols.wall),rgba(cols.concrete),.88) : rgba(deckEdge ? cols.deckFace : cols.wall);
    // The library entry pit is an open stair in a cut-away interior.
    // Its brick return borders B1 even with the terrain layer enabled.
    // Use thin retaining walls here to keep the fan out of the desks.
    const neighbors=tr.f.id==="lib-entr-pit" ? basementsCov : basements;
    addTerraceWalls(m, tr, { groundAt, surveyGround, terraces, paths: slopes, buildings: bldBots, lids, covered, boardCap: deckEdge ? paintDeckCap : undefined, deckTop: deckTops.has(tr), topColor: (f, p) => { const col = topColor(f, p); return col ? tint(col) : null; }, basements:neighbors, basementsCov, glazed, cull, portal }, tint(edgeColor), look);
    if(tr.f.wellScreen)lightWell(m,tr.elev);
    if(tr.f.roofCourt)roofCourt(m,tr.elev,tr.f.westernSlope);
  });
  // 地形を外したとき（目が地面より下：図書館の地下などを歩くとき）だけ描く、天井のない平地の床。ふだんは地形（と地形に貼った路面）が床なので描かない
  // （campus3dLayer は地形のないときだけ描く）。地下から窓越しに明かり取り（掘った平地）を見ると床が消え、海の高さの地図が見えた（2026-11-14、ユーザー
  // 「図書館の中から窓越しに明かり取りを見ると床が透明」）。色は路面（石・砂利など）の形ごと：平地の形の中だけに切って、その平地の高さに重ねる（上の順の路面ほど上）
  const under = new Mesh();
  const boxOfRing = (r) => [Math.min(...r.map((q) => q[0])), Math.min(...r.map((q) => q[1])), Math.max(...r.map((q) => q[0])), Math.max(...r.map((q) => q[1]))];
  if (!onlyInside) terraces.forEach((tr) => {
    if (tr.side > 0 || tr.f.ceiling > 0 || lids.has(tr)) return;
    const c = tr.ring.reduce((s, p) => [s[0] + p[0] / tr.ring.length, s[1] + p[1] / tr.ring.length], [0, 0]);
    under.polygon([tr.ring], tr.elev + 0.004, [0, 0, 1], paintAt(c) || campusGround || lit(rgba(cols.wall)));
    if (!clip) return;
    const b = boxOfRing(tr.ring);
    paints
      .filter((s) => s.box[0] < b[2] && s.box[2] > b[0] && s.box[1] < b[3] && s.box[3] > b[1])
      .sort((x, y) => SURFACE_ORDER.indexOf(x.f.kind) - SURFACE_ORDER.indexOf(y.f.kind))
      .forEach((s, k) => {
        let parts = null;
        try {
          parts = clip.intersection([[...tr.ring, tr.ring[0]]], [[...s.ring, s.ring[0]]]);
        } catch {
          return;
        }
        const col = lit(paintTone(surfaceColor(s.f)));
        for (const pg of parts || []) under.polygon(pg, tr.elev + 0.007 + k * 0.002, [0, 0, 1], col);
      });
  });
  if (!onlyInside) slopes.forEach((sl) => {
    const tint = sl.f.id === selectedId ? (c) => mix(c, acc, 0.45) : (c) => c;
    if(sl.f.hillStair) {
      gardenStair(m,haze,sl.treads || stairSteps(sl.prof,sl.f.riser,sl.cum));
      return;
    }
    if (sl.f.type === "stairs" && !sl.f.courtTreads) addStairs(m, thin, sl, groundAt, cols, tint, finishes, deckTint(sl.f.id));
    if (i1PavedRamp(sl)) ishikawadaiRamp(m,sl,Math.min(1,nightDeck/.6),tint);
    // 壁の色：坂は material（木の歩道の縁など）、ほかはコンクリート
    if (sl.f.side === 0 && sl.walls) addSlopeWalls(m, sl, groundAt, tint(rgba(cols[sl.f.wallMaterial && MATERIAL_COLOR[sl.f.wallMaterial] ? MATERIAL_COLOR[sl.f.wallMaterial] : sl.f.type === "slope" && sl.f.material ? stairsColorKey(sl.f) : "wall"])));
  });
  const cc = rgba(cols.ceiling);
  if (!onlyInside) ceilings.forEach(({ rings, z }) => m.polygon(rings.map((r) => r.map(toXY)), z, [0, 0, -1], cc));
  // 浮いた建物（base。附属図書館の学習棟）の階の天井ふところ（天井と上の階の床のあいだ・船底と下の階の床のあいだの空洞）をふさぐ（2026-11-14
  // ユーザーの目印「二階の天井と三階の床の隙間が空いている空洞に、うめて」）：edgeBot＝外まわりの床の縁を下ろす先（下の階の天井と船底の高いほう）、
  // plenumTop＝天井の穴のふちの帯の上の端（上の階の床の下の面。そこが上の階の床の穴なら帯なし）、いちばん上の階は外まわりも屋根の下の天井まで
  const plenum = new Map();
  const floatFloors = new Map();
  features.forEach((f) => {
    if (f.type !== "floor" || !(f.hostRef?.base > 0)) return;
    if (!floatFloors.has(f.host)) floatFloors.set(f.host, []);
    floatFloors.get(f.host).push(f);
  });
  for (const fls of floatFloors.values()) {
    fls.sort((a, b) => a.z - b.z);
    const host = fls[0].hostRef;
    const hring = host.coords.map(toXY);
    const soffH = buildingSoffit(host, hring);
    const gh = groundAt(host.groundRef || toLngLat(hring[0]));
    fls.forEach((f, i) => {
      const below = fls[i - 1] || null, up = fls[i + 1] || null;
      const o = {};
      if (soffH && Number.isFinite(gh) && f.z >= host.base - 0.01) {
        const lc = below?.ceiling ? floorG0(below, groundAt) + below.z + below.ceiling.z : -Infinity;
        o.edgeBot = (p) => Math.max(lc, gh + soffH.at(p));
      }
      if (f.ceiling) {
        if (up) {
          const top = floorG0(up, groundAt) + up.z - up.slab;
          const upRing = up.coords.map(toXY), upHoles = (up.holes || []).map((h) => (h.coords || []).map(toXY));
          o.plenumTop = (p) => (pointInRing(p[0], p[1], upRing) && !upHoles.some((h) => pointInRing(p[0], p[1], h)) ? top : null);
        } else {
          const ca = roofWallAt(host, groundAt);
          o.plenumTop = (p) => ca(p);
          o.plenumOuter = true;
        }
      }
      plenum.set(f.id, o);
    });
  }
  // 殻のある建物の階（外からは殻の窓ごしにしか見えない）の三角形の範囲（頂点の番号）。描く側（campus3dChunks）が遠い升目では描かない
  const interior = { m: [], glass: [], veil: [], cull: [] };
  const INSIDE_KEYS = ["m", "glass", "veil", "cull"];
  // 階の中を書く入れ物：ふだんは上と同じ。onlyInside は新しい入れ物（上の捨てる入れ物には書かない）
  const F = onlyInside
    ? { m: new Mesh(daylight), glassy: new Mesh(), veil: new Mesh(), cull: new Mesh(), finishes: new Map(), lightPlans: [], bookRacks: [], marketStock: marketStockCollection(worldOf) }
    : { m, glassy, veil, cull, finishes, lightPlans, bookRacks, marketStock };
  if (onlyInside) {
    autoDoors = [];
    autoPsd = [];
    autoEsc = [];
    autoClocks = [];
  }
  const concourse=[],platforms=[];
  // 詳細モード：建物の階（切り取った階は、その階の壁の上の端より上を描かない）と、地下の階の下を掘ったふちの帯
  features.forEach((f) => {
    if (f.type !== "floor") return;
    // 玄関の両開き扉・階段・敷居は外観の一部。外装と一緒に一度だけ作る。
    const omitted = inside && !inside.has(f.host);
    if (f.courtEntry) {
      if (onlyInside && omitted) return;
      f = courtVestibule(f, onlyInside ? "inside" : omitted ? "shell" : "all");
    } else if (f.id === "i3-1f") {
      if (onlyInside && omitted) return;
      f = i3Vestibule(f, onlyInside ? "inside" : omitted ? "shell" : "all");
    } else if (f.libraryFoyer || f.id === "hon-int-1f-ent") {
      // The ramp and the moving doorway form part of the exterior.
      // Waiting for the inside buffer leaves a grey lid over the portico.
      if (onlyInside) return;
    } else if (omitted) return;
    const selected = f.id === selectedId ? (c) => mix(c, acc, 0.45) : (c) => c;
    // The sales floor and its fixtures stay under the shop lights after sunset.
    const tint = f.lit ? (c) => { const [r,g,b] = selected(c); return [r,g,b,.5]; } : selected;
    const host = f.hostRef || null;
    const g0 = floorG0(f, groundAt);
    if(!f.cut && isConcourse(f) && Number.isFinite(g0))concourse.push(f);
    if(!f.cut && f.platformLights && Number.isFinite(g0))platforms.push(f);
    if (!f.cut && f.ceiling && Number.isFinite(g0) && ["rubber", "studdedRubber", "cvs", "marketVinyl"].includes(f.finish)) {
      const plan = ceilingLightPlan(f, g0 + f.z, ll => worldOf(toXY(ll)));
      if (plan) F.lightPlans.push(plan);
    }
    // いくつもの建物にまたがる階（hostRefs。本館）：点の上の屋根の下の天井は、その点を含む建物から（どれにも入らなければ host）
    let ceilAt = host ? roofWallAt(host, groundAt) : null;
    if (f.hostRefs?.length > 1) {
      // For multi-wing floors the same few roofs are queried at
      // thousands of vertices. Keep the original overlap priority.
      const per = f.hostRefs.map((h) => {
        const ring = h.coords.map(toXY);
        return { ring, box: ringBoxOf(ring), at: roofWallAt(h, groundAt) };
      });
      const dflt = ceilAt;
      ceilAt = (q) => {
        const x = q[0], y = q[1];
        for (const h of per) {
          const b = h.box;
          if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
          if (pointInRing(x, y, h.ring)) return h.at(q);
        }
        return dflt ? dflt(q) : Infinity;
      };
    }
    // 殻の屋根の上に別の建物の階の床がのるところは、その床の下の面まで（sitOnRings。西5号館の階段室の壁）
    const sitOn = host && ceilAt ? sitOnRings(host) : [];
    if (sitOn.length) {
      const below = ceilAt;
      ceilAt = (q) => {
        for (const o of sitOn) if (pointInRing(q[0], q[1], o.ring)) return o.zb;
        return below(q);
      };
    }
    const highlight = f.id === selectedId ? [acc[0], acc[1], acc[2], 0.45] : [0, 0, 0, 0];
    const shut = drawnShells.has(f.host) && !f.libraryFoyer, n0 = shut ? [F.m.s.n, F.glassy.s.n, F.veil.s.n, F.cull.s.n] : null;
    const plaza=f.host===TAKI_SHELL && f.id.startsWith("taki-int-") && Number.isFinite(g0);
    const room=roomRange(f.id);
    const reading=isReadingFloor(f);
    const tsubame=f.id==="w5-2f-floor";
    const begin=(plaza || room || reading || tsubame) && [F.m.s.n,F.cull.s.n];
    if(f.courtEntrance && !f.wallsOnly && Number.isFinite(g0))forecourtFixtures(F.m,g0,f.cut,F.glassy);
    if(f.id==="i2-1f" && f.labLink && !f.wallsOnly && Number.isFinite(g0)){
      courtLobby(F.m,f,g0+f.z,{addTube,planeText,textWidth,seeded});
      if(f.labCourt)f={...f,items:f.items.filter(it=>!it.ringSettee)};
    }
    if(f.id==="i8-int-1f" && f.eightVestibule && !f.wallsOnly && Number.isFinite(g0)){
      eightLobby(F.m,f,g0+f.z,{glass:F.glassy,addTube,planeText,textWidth});
      f={...f,items:f.items.filter(it=>!it.eightFitting)};
    }
    if(f.id==="i6-1f" && f.sixCourt && !f.wallsOnly && Number.isFinite(g0))
      sixLobby(F.m,f,g0+f.z,{addTube,planeText,textWidth,seeded,addBlob,ICO0});
    addFloor({ m: F.m, finishes: F.finishes, glassy: F.glassy, veil: F.veil, cull: F.cull }, f, { groundAt, hostShell:drawnShells.has(f.host), tint, highlight, bookRacks: F.bookRacks, marketStock: F.marketStock, plazaLights, deckTint: deckTint(f.id), paintAt, ceilAt, cutTop: f.cut && Number.isFinite(g0) ? g0 + f.z + f.height - f.slab + 0.05 : Infinity, glazed, doors: autoDoors, psd: autoPsd, esc: autoEsc, clocks: autoClocks, text: FLOOR_TEXT, ...(plenum.get(f.id) || {}) });
    if(room) {
      const scale=worldX(1);
      tagRoom(F.m,begin[0],room,scale,f);
      tagRoom(F.cull,begin[1],room,scale,f);
    }
    if(reading) {
      tagLibrary(F.m,begin[0]);
      tagLibrary(F.cull,begin[1]);
    }
    if(tsubame) {
      if(f.supperSurvey)F.finishes.supperSurvey=true;
      stampDining(F.m,begin[0]);
      stampDining(F.cull,begin[1]);
    }
    if(plaza) {
      if(!f.cut)addRoomServices(F.m,f,g0+f.z);
      shadeRoom(F.m,begin[0]);
      shadeRoom(F.cull,begin[1]);
    }
    if (shut) [F.m, F.glassy, F.veil, F.cull].forEach((x, i) => { if (x.s.n > n0[i]) interior[INSIDE_KEYS[i]].push([n0[i], x.s.n]); });
  });
  for(const group of [concourse,platforms])if(group.length) {
    const f=group[0];
    const plan=concourseLightPlan(group,floorG0(f,groundAt)+f.z,ll=>worldOf(toXY(ll)),worldOf([1,0])[0]);
    if(plan)F.lightPlans.push(plan);
  }
  // 掘らない地下の階に面したふちの帯は、その床から PASS_CLEAR m より上だけ（連絡通路の口。歩く当たり campus3dWalk と同じ形）
  if (!onlyInside) {
    const cutFloors = cutFloorRegions(features, groundAt);
    const digGround = pavingSubgrade(graded, groundAt);
    digs.forEach((d) => addDigBand(m, d, digs, digGround, paintAt, campusGround, cutFloors));
  }
  const doors = autoDoors;
  autoDoors = null;
  // ホームドアの戸の口（電車に合わせて開く。campus3dPsd.js が描く）
  const psd = autoPsd;
  autoPsd = null;
  // エスカレーター（{ e, zf }。段は campus3dEscalator.js が動かす）
  const esc = autoEsc;
  autoEsc = null;
  // 計算式の時計の面（{ o, u, n, z0, w, h, d }。光る字は campus3dMathClock）
  const clocks = autoClocks;
  autoClocks = null;
  if (onlyInside) {
    const none = new Mesh().result();
    return { ...F.m.result(), floors: buildFloorFinishes(F.finishes), lightPlans: F.lightPlans, marketStock: F.marketStock.result(), bookRacks: F.bookRacks.map(r => projectBookRack(r, worldOf)), thin: none, glass: F.glassy.result(), screen: none, haze: none, veil: F.veil.result(), cull: F.cull.result(), portal: none, under: none, doors, psd, esc, clocks, interior };
  }
  return { ...m.result(), floors: buildFloorFinishes(finishes), lightPlans, marketStock: marketStock.result(), bookRacks: bookRacks.map(r => projectBookRack(r, worldOf)), thin: thin.result(), glass: glassy.result(), screen: screen.result(), haze: haze.result(), veil: veil.result(), cull: cull.result(), portal: portal.result(), under: under.result(), doors, psd, esc, clocks, interior };
}

// 中のある建物（detailShell）の屋根の下の天井に渡すもの：大梁を通す柱（その建物の階の、屋根の下の天井まで届く細い物の中心）と、
// 点の下のいちばん上の床の標高（floorAt。大梁がその床から頭の高さより上）
function shellCeiling(h, features, groundAt) {
  const ceilAt = roofCeilAt(h, groundAt);
  const cols = [];
  const slabs = [];
  for (const fl of features) {
    if (fl.type !== "floor" || !fl.host || !floorHosts(fl).includes(h.id)) continue;
    const g = floorG0(fl, groundAt);
    if (!Number.isFinite(g)) continue;
    slabs.push({ ring: fl.coords.map(toXY), z: g + fl.z });
    for (const it of fl.items || []) {
      const r = it.coords.map(toXY);
      if (r.length < 3 || Math.abs(ringArea(r)) > 1.2 || it.z1 - it.z0 < 2.5) continue;
      const ce = r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);
      if (g + fl.z + it.z1 >= ceilAt(ce) - 0.3) cols.push(ce);
    }
  }
  const floorAt = (q) => slabs.reduce((z, sl) => (sl.z > z && pointInRing(q[0], q[1], sl.ring) ? sl.z : z), -Infinity);
  return { cols, floorAt };
}

// 橋の上を通るルート（[[lng, lat, 床の標高], ...] の並び）を、画面上で決まった太さの帯にする。
// off は帯の横方向（太さはレイヤーが px で掛ける）。点ごとに小さな円を置いて、曲がり角と端を丸くする
export function buildRibbons(pieces, lift = 0.08) {
  const pos = [];
  const off = [];
  const add = (p, o) => {
    pos.push(p[0], p[1], p[2]);
    off.push(o[0], o[1]);
  };
  pieces.forEach((piece) => {
    const P = piece.map(([lng, lat, z]) => [(mercX(lng) - ORIGIN[0]) * MERC_SCALE, (mercY(lat) - ORIGIN[1]) * MERC_SCALE, z + lift]);
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i];
      const b = P[i + 1];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = Math.hypot(dx, dy);
      if (l < 1e-9) continue;
      const n = [-dy / l, dx / l];
      const nn = [-n[0], -n[1]];
      [[a, n], [a, nn], [b, n], [b, n], [a, nn], [b, nn]].forEach(([p, o]) => add(p, o));
    }
    P.forEach((p) => {
      for (let k = 0; k < 8; k++) {
        const a0 = (k / 8) * Math.PI * 2;
        const a1 = ((k + 1) / 8) * Math.PI * 2;
        add(p, [0, 0]);
        add(p, [Math.cos(a0), Math.sin(a0)]);
        add(p, [Math.cos(a1), Math.sin(a1)]);
      }
    });
  });
  return { pos: new Float32Array(pos), off: new Float32Array(off), count: pos.length / 3 };
}
