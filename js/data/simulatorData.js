/**
 * js/data/simulatorData.js — DATA LAYER ONLY (no logic).
 * Holds the branching Digital Arrest story scenario with choices, consequences,
 * and "What a real officer would never do" notes.
 */

export const SIMULATOR_SCENES = {
  start: {
    id: "start",
    stepNumber: 1,
    speaker: "Unknown Caller (+91-XXXX-8821)",
    dialogue:
      "Hello, this is Officer Verma from Mumbai Narcotics & Cyber Branch. A FedEx parcel containing illegal passports was booked using your Aadhaar number. Your SIM and bank accounts will be blocked in 2 hours unless you stay on this call.",
    realOfficerNote:
      "Real police, NCB, Customs, or TRAI never threaten citizens with sudden SIM blocks or handle criminal investigations over random phone calls.",
    choices: [
      {
        label: "Hang up right away, block the number, and tell a family member",
        nextId: "outcome_hung_up_early",
        consequence:
          "You cut off the scammer's fear script before they could gather any personal details or pull you into a video call."
      },
      {
        label: "Stay on the call to explain it was a mistake and prove your innocence",
        nextId: "video_pressure",
        consequence:
          "The caller sounds pleased that you are listening and immediately escalates to strict isolation rules."
      }
    ]
  },
  video_pressure: {
    id: "video_pressure",
    stepNumber: 2,
    speaker: "Person in Police Uniform (Skype Video Call)",
    dialogue:
      "Do not hang up or speak to parents or friends—this is a confidential Supreme Court investigation. You are under 'digital arrest'. Lock your room door, keep your camera on, and show your Aadhaar card on video.",
    realOfficerNote:
      "Indian law has NO concept of 'digital arrest'. Real officers never conduct custodial interrogation on Skype/WhatsApp or forbid you from talking to family or a lawyer.",
    choices: [
      {
        label: "End the video call immediately and talk to a parent or friend nearby",
        nextId: "outcome_exited_video",
        consequence:
          "Breaking secrecy immediately stops the scammer's main psychological trick: keeping you isolated and panicked."
      },
      {
        label: "Keep the camera on because the uniform and fake warrant look real",
        nextId: "money_demand",
        consequence:
          "Scammers show printed emblems and forged court letters on camera to push toward the final step: taking your money."
      }
    ]
  },
  money_demand: {
    id: "money_demand",
    stepNumber: 3,
    speaker: "Fake CBI Supervisor (Video Call)",
    dialogue:
      "Your bank savings look suspicious. To prove your account is clean, transfer Rs 50,000 right now to this 'Reserve Bank Verification Account'. Once our check finishes in 20 minutes, the money will be returned.",
    realOfficerNote:
      "Real government agencies, courts, RBI, and police NEVER ask citizens to transfer money into 'verification' or 'safe custody' accounts.",
    choices: [
      {
        label: "Refuse to pay, end the call, and save screenshots to report on 1930",
        nextId: "outcome_refused_payment",
        consequence:
          "You kept your money protected and can report the caller ID and fake warrant screenshot on 1930 / cybercrime.gov.in."
      },
      {
        label: "Transfer the money hoping it gets refunded in 20 minutes",
        nextId: "outcome_transferred",
        consequence:
          "The scammer immediately closes the call or invents a second fee. Once sent, scammers split funds rapidly across mule accounts."
      }
    ]
  },
  outcome_hung_up_early: {
    id: "outcome_hung_up_early",
    isEnding: true,
    outcomeType: "protected",
    title: "Strong Stop: You Hung Up Early",
    summary:
      "Great response. Hanging up at the first scare script prevented isolation, identity exposure, and any financial loss.",
    realOfficerNote:
      "If a real legal notice ever existed, police deliver written summons properly—never by threatening instant arrest over a surprise phone call.",
    lessons: [
      "Real agencies do not call demanding immediate compliance in 2 hours.",
      "Never confirm your Aadhaar, bank balance, or address to unknown callers.",
      "Report scam numbers at cybercrime.gov.in (Chakshu / Suspect Repository)."
    ]
  },
  outcome_exited_video: {
    id: "outcome_exited_video",
    isEnding: true,
    outcomeType: "protected",
    title: "Calm Recovery: You Broke Isolation",
    summary:
      "Even after picking up a video call, ending it and bringing in someone you trust stops the scam cold.",
    realOfficerNote:
      "No real officer can forbid you from stepping out of a room or consulting a family member or lawyer.",
    lessons: [
      "Uniforms and printed court PDFs on screen are props—anyone can fake them.",
      "Never show Aadhaar or PAN documents in front of a caller's camera.",
      "Save the screenshot and report the incident if you shared any ID photo."
    ]
  },
  outcome_refused_payment: {
    id: "outcome_refused_payment",
    isEnding: true,
    outcomeType: "protected",
    title: "Stopped Before Loss: Zero Money Sent",
    summary:
      "Scammers push hardest right before a bank transfer. Refusing to send 'verification money' protected your account.",
    realOfficerNote:
      "No Indian authority verifies your innocence by taking money into a 'verification account'.",
    lessons: [
      "Police and RBI never collect verification deposits from citizens.",
      "Change passwords if you revealed banking info and report the caller at 1930.",
      "Talk through what happened with a parent, mentor, or trusted friend."
    ]
  },
  outcome_transferred: {
    id: "outcome_transferred",
    isEnding: true,
    outcomeType: "at_risk",
    title: "Warning: Fraud Transfer Triggered",
    summary:
      "This choice shows how 'digital arrest' scripts pressure victims into paying. If this happens in real life, acting fast in the first hours can still help freeze funds.",
    realOfficerNote:
      "If someone transferred money in a scam, immediate action is critical—do not feel ashamed or stay quiet.",
    lessons: [
      "Step 1: Call 1930 immediately (24x7 National Cyber Crime Helpline) with transaction details.",
      "Step 2: Call your bank's official helpline (never a number from search ads) to freeze/dispute transfers.",
      "Step 3: File an online complaint with screenshots and UTR IDs at cybercrime.gov.in."
    ]
  }
};
