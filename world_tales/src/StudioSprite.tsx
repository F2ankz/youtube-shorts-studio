import React from "react";
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type SpriteName =
  | "char_germany"
  | "char_germany_shock"
  | "char_germany_squished"
  | "char_austria"
  | "char_russia"
  | "char_russia_shock"
  | "char_britain"
  | "char_france"
  | "char_archduke_shock"
  | "char_princip"
  | "char_belgium"
  | "char_serbia"
  | "char_usa"
  | "prop_car_1914"
  | "prop_scroll_1839"
  | "prop_bomb"
  | "prop_explosion"
  | "prop_treaty_stack"
  | "prop_wrong_turn_sign"
  | "prop_sandwich"
  | "la_napoleon"
  | "la_diplomat1"
  | "la_diplomat2"
  | "la_jefferson"
  | "la_diplomat1_shock"
  | "la_diplomat2_shock"
  | "la_britain"
  | "la_haiti_rebel"
  | "la_french_soldier"
  | "la_soldier_yellow"
  | "la_ship"
  | "la_napoleon_portrait"
  | "la_map_easel"
  | "la_briefcase_cash"
  | "la_baguette"
  | "la_empty_wallet"
  | "td_spain"
  | "td_portugal"
  | "td_spain_shock"
  | "td_pope"
  | "td_columbus"
  | "td_cabral"
  | "td_ottoman"
  | "td_rivals_duo"
  | "td_caravel"
  | "td_spice_chest"
  | "td_scroll_1494"
  | "td_compass_quill"
  | "tm_dutch_merchant"
  | "tm_dutch_merchant_shock"
  | "tm_sultan"
  | "tm_botanist"
  | "tm_tavern_trader"
  | "tm_auctioneer"
  | "tm_sailor_onion"
  | "tm_crying_speculator"
  | "tm_tulip_augustus"
  | "tm_canal_mansion"
  | "tm_tulip_bulb"
  | "tm_voc_ship"
  | "ak_tsar"
  | "ak_tsar_crying"
  | "ak_seward"
  | "ak_usa_jackpot"
  | "ak_russian_envoy"
  | "ak_critic"
  | "ak_gold_miner"
  | "ak_polar_bear"
  | "ak_scroll_1867"
  | "ak_sea_otter"
  | "ak_gold_crate"
  | "ak_oil_derrick"
  | "cv_doctor"
  | "cv_traveler_shock"
  | "cv_panic_shopper"
  | "cv_wfh_guy"
  | "cv_virus"
  | "cv_airplane"
  | "cv_lockdown_barrier"
  | "cv_vaccine_vial"
  | "cp_turing"
  | "cp_engineer_shock"
  | "cp_bug_moth_log"
  | "cp_garage_inventor"
  | "cp_eniac"
  | "cp_apollo_rocket"
  | "cp_retro_pc"
  | "cp_smartphone_chip"
  | "pn_roosevelt"
  | "pn_french_engineer_shock"
  | "pn_colombia_no"
  | "pn_doctor_gorgas"
  | "pn_warship"
  | "pn_cargo_ship"
  | "pn_mosquito"
  | "pn_treaty_1903"
  | "kr_us_colonels"
  | "kr_stalin"
  | "kr_macarthur"
  | "kr_divided_family"
  | "kr_t34_tank"
  | "kr_landing_ship"
  | "kr_ruler_pencil"
  | "kr_armistice_1953"
  | "bw_allied_pilot"
  | "bw_east_guard"
  | "bw_schabowski_oops"
  | "bw_celebrating_germans"
  | "bw_cargo_plane"
  | "bw_wall_segment"
  | "bw_checkpoint_sign"
  | "bw_supply_parachute"
  | "cm_jfk_tense"
  | "cm_khrushchev"
  | "cm_arkhipov_hero"
  | "cm_castro"
  | "cm_nuclear_missile"
  | "cm_b59_submarine"
  | "cm_u2_spyplane"
  | "cm_red_hotline"
  | "sm_siam_statesman"
  | "sm_british_general"
  | "sm_french_admiral"
  | "sm_tsar_russia"
  | "sm_french_gunboat"
  | "sm_red_bag_gold"
  | "sm_steam_train"
  | "sm_treaty_scroll"
  | "jp_rescue_worker"
  | "jp_seismologist"
  | "jp_hazmat_tech"
  | "jp_safe_family"
  | "jp_tsunami_wave"
  | "jp_tsunami_stone"
  | "jp_nuclear_plant"
  | "jp_warning_buoy"
  | "ch_control_engineer"
  | "ch_liquidator_hazmat"
  | "ch_suicide_diver"
  | "ch_swedish_scientist"
  | "ch_reactor_ruin"
  | "ch_pripyat_ferris"
  | "ch_radiation_cloud"
  | "ch_sarcophagus_arch"
  | "ar_soviet_planner"
  | "ar_stranded_captain"
  | "ar_bioweapon_scientist"
  | "ar_kazakh_engineer"
  | "ar_rusted_ship"
  | "ar_cotton_harvest"
  | "ar_biohazard_drum"
  | "ar_kokaral_dam"
  | "st_thai_envoy"
  | "st_japan_officer_shock"
  | "st_serithai_agent"
  | "st_allied_commander"
  | "st_landing_ship"
  | "st_secret_envelope"
  | "st_supply_chute"
  | "st_peace_medal"
  | "tl_wild_boar_boy"
  | "tl_british_diver"
  | "tl_thai_navy_seal"
  | "tl_doctor_diver"
  | "tl_water_pump"
  | "tl_oxygen_tank"
  | "tl_narrow_squeeze"
  | "tl_rescue_stretcher"
  | "tk_king_taksin"
  | "tk_burmese_general_shock"
  | "tk_thai_warrior"
  | "tk_chantaburi_guard"
  | "tk_smashed_rice_pot"
  | "tk_war_elephant"
  | "tk_royal_war_junk"
  | "tk_ayutthaya_spire"
  | "ay_phetracha_commander"
  | "ay_french_general_shock"
  | "ay_phaulkon_nervous"
  | "ay_siamese_musketeer"
  | "ay_french_manowar"
  | "ay_bangkok_star_fort"
  | "ay_bronze_cannon"
  | "ay_royal_letter"
  | "cb_thai_ranger"
  | "cb_invading_general_shock"
  | "cb_thai_diplomat"
  | "cb_artillery_crew"
  | "cb_t54_tank"
  | "cb_f5_jet"
  | "cb_bunker_sandbag"
  | "cb_border_marker";

interface StudioSpriteProps {
  name: SpriteName;
  height: number;
  flipX?: boolean;
  enterDelay?: number;
  bobAmplitude?: number;
  bobSpeed?: number;
  tiltDeg?: number;
  staticPose?: boolean;
  label?: string;
}

export const StudioSprite: React.FC<StudioSpriteProps> = ({
  name,
  height,
  flipX = false,
  enterDelay = 0,
  bobAmplitude = 4.5,
  bobSpeed = 0.17,
  tiltDeg = 0,
  staticPose = false,
  label,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - enterDelay);

  const rawPop = spring({
    frame: local,
    fps,
    config: { damping: 13, stiffness: 195, mass: 0.68 },
  });
  const pop = staticPose ? 1 : rawPop;

  const bobY = staticPose ? 0 : Math.sin(local * bobSpeed) * bobAmplitude;
  const rockDeg = staticPose ? tiltDeg : tiltDeg + Math.sin(local * bobSpeed * 0.75) * 1.6;
  // Subtle squash-and-stretch breathing so hand-drawn characters feel alive!
  const breathY = staticPose ? 1 : 1 + Math.sin(local * bobSpeed * 2) * 0.018;
  const breathX = staticPose ? 1 : 1 - Math.sin(local * bobSpeed * 2) * 0.012;

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${bobY}px) scale(${pop}) rotate(${rockDeg}deg)`,
        transformOrigin: "bottom center",
        filter: "drop-shadow(0px 12px 16px rgba(12, 10, 8, 0.52))",
        pointerEvents: "none",
      }}
    >
      <Img
        src={staticFile(`sprites/${name}.png`)}
        style={{
          height,
          width: "auto",
          transform: `scale(${(flipX ? -1 : 1) * breathX}, ${breathY})`,
          transformOrigin: "50% 100%",
          display: "block",
        }}
      />
      {label && (
        <div
          style={{
            marginTop: 4,
            fontFamily: "'IBM Plex Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 26,
            color: "#FFFBEB",
            WebkitTextStroke: "6px #16120E",
            paintOrder: "stroke fill",
            textShadow: "0 4px 10px rgba(0,0,0,0.75)",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};
