// Node.js v22.17.1

const API_KEY = process.env["API_KEY"];

const ONE_HOUR = 60 * 60 * 1000;

/**
 * @typedef Patient
 * @type {object}
 * @property {string} patient_id
 * @property {string} name
 * @property {number} age
 * @property {string} blood_pressure
 * @property {number} temperature
 * @property {string} visit_date
 * @property {string} diagnosis
 * @property {string} medications
 * @property {string} patient_id
 */

/**
 * @typedef Pagination
 * @type {object}
 * @property {number} page
 * @property {number} limit
 * @property {number} total
 * @property {number} totalPages
 * @property {boolean} hasNext
 * @property {boolean} hasPrevious
 */

/**
 * @typedef Metadata
 * @type {object}
 * @property {string} timestamp
 * @property {string} version
 * @property {string} requestId
 */

/**
 * @typedef PatientsResponse
 * @type {object}
 * @property {Patient[]} data
 * @property {Pagination} pagination
 * @property {Metadata} metadata
 */

/**
 * @param {Patient} patient
 * @returns {boolean}
 */
function has_blood_pressure(patient) {
  // null, undefined, empty
  if (!patient.blood_pressure) {
    return false;
  }

  // malformed
  if (!/\d+\/\d+/.test(patient.blood_pressure)) {
    return false;
  }

  return true;
}
/**
 * @param {Patient} patient
 * @returns {number}
 */
function blood_pressure_risk(patient) {
  if (!has_blood_pressure(patient)) {
    return 0;
  }

  let [systolic, diastolic] = patient.blood_pressure.split("/");
  systolic = parseInt(systolic);
  diastolic = parseInt(diastolic);

  // Check highest risk categories first to ensure risk falls into the highest category
  if (systolic >= 140 || diastolic >= 90) {
    return 3;
  } else if (systolic >= 130 || diastolic >= 80) {
    return 2;
  } else if (systolic >= 120) {
    // diastolic is guaranteed to be < 80
    return 1;
  } else {
    return 0;
  }
}

function test_blood_pressure_risk() {
  const TEST_CASES = [
    { input: { blood_pressure: "140/80" }, expected: 3 },
    { input: { blood_pressure: "120/90" }, expected: 3 },
    { input: { blood_pressure: "120/80" }, expected: 2 },
    { input: { blood_pressure: "130/70" }, expected: 2 },
    { input: { blood_pressure: "120/80" }, expected: 2 },
    { input: { blood_pressure: "120/70" }, expected: 1 },
    { input: { blood_pressure: "110/70" }, expected: 0 },
    { input: { blood_pressure: "120/" }, expected: 0 },
    { input: { blood_pressure: "/80" }, expected: 0 },
    { input: { blood_pressure: "N/A" }, expected: 0 },
    { input: { blood_pressure: "INVALID" }, expected: 0 },
    { input: { blood_pressure: "" }, expected: 0 },
    { input: { blood_pressure: undefined }, expected: 0 },
  ];

  for (const test_case of TEST_CASES) {
    const result = blood_pressure_risk(test_case.input);
    if (result !== test_case.expected) {
      console.error(
        `${test_case.input.blood_pressure} => ${result} !== ${test_case.expected}`,
      );
    }
  }
}

/**
 * @param {Patient} patient
 * @returns {boolean}
 */
function has_temperature(patient) {
  // non-numeric, null, undefined, empty
  return typeof patient.temperature === "number";
}

/**
 * @param {Patient} patient
 * @returns {number}
 */
function temperature_risk(patient) {
  if (!has_temperature(patient)) {
    return 0;
  }

  if (patient.temperature <= 99.5) {
    return 0;
  } else if (patient.temperature <= 100.9) {
    return 1;
  } else {
    return 2;
  }
}

function test_temperature_risk() {
  const TEST_CASES = [
    { input: { temperature: 98.6 }, expected: 0 },
    { input: { temperature: 99 }, expected: 0 },
    { input: { temperature: 100 }, expected: 1 },
    { input: { temperature: 101 }, expected: 2 },
    { input: { temperature: 102 }, expected: 2 },
    { input: { temperature: "N/A" }, expected: 0 },
    { input: { temperature: "INVALID" }, expected: 0 },
    { input: { temperature: "" }, expected: 0 },
    { input: { temperature: undefined }, expected: 0 },
  ];

  for (const test_case of TEST_CASES) {
    const result = temperature_risk(test_case.input);
    if (result !== test_case.expected) {
      console.error(
        `${test_case.input.temperature} => ${result} !== ${test_case.expected}`,
      );
    }
  }
}

/**
 * @param {Patient} patient
 * @returns {boolean}
 */
function has_age(patient) {
  // non-numeric, null, undefined, empty
  return typeof patient.age === "number";
}

/**
 * @param {Patient} patient
 * @returns {number}
 */
function age_risk(patient) {
  if (!has_age(patient)) {
    return 0;
  }

  if (patient.age < 40) {
    return 0;
  } else if (patient.age <= 65) {
    return 1;
  } else {
    return 2;
  }
}

function test_age_risk() {
  const TEST_CASES = [
    { input: { age: 35 }, expected: 0 },
    { input: { age: 40 }, expected: 1 },
    { input: { age: 55 }, expected: 1 },
    { input: { age: 65 }, expected: 1 },
    { input: { age: 98.6 }, expected: 2 },
    { input: { age: 99 }, expected: 2 },
    { input: { age: 100 }, expected: 2 },
    { input: { age: 101 }, expected: 2 },
    { input: { age: 102 }, expected: 2 },
    { input: { age: "N/A" }, expected: 0 },
    { input: { age: "INVALID" }, expected: 0 },
    { input: { age: "" }, expected: 0 },
    { input: { age: undefined }, expected: 0 },
  ];

  for (const test_case of TEST_CASES) {
    const result = age_risk(test_case.input);
    if (result !== test_case.expected) {
      console.error(
        `${test_case.input.age} => ${result} !== ${test_case.expected}`,
      );
    }
  }
}

function test_samples() {
  const TEST_CASES = [
    {
      input: {
        patient_id: "DEMO001",
        name: "TestPatient, John",
        age: 45,
        gender: "M",
        blood_pressure: "120/80",
        temperature: 98.6,
        visit_date: "2024-01-15",
        diagnosis: "Sample_Hypertension",
        medications: "DemoMed_A 10mg, TestDrug_B 500mg",
      },
      expected: { risk: 3, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO002",
        name: "AssessmentUser, Jane",
        age: 67,
        gender: "F",
        blood_pressure: "140/90",
        temperature: 99.2,
        visit_date: "2024-01-16",
        diagnosis: "Eval_Diabetes",
        medications: "FakeMed 1000mg",
      },
      expected: { risk: 5, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO003",
        name: "SkillsTest, Bob",
        age: 34,
        gender: "M",
        blood_pressure: "110/70",
        temperature: 98.4,
        visit_date: "2024-01-17",
        diagnosis: "Routine_Checkup",
        medications: "n/a",
      },
      expected: { risk: 0, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO004",
        name: "CodeChallenge, Alice",
        age: 52,
        gender: "F",
        blood_pressure: "INVALID_BP_FORMAT",
        temperature: 99.1,
        visit_date: "2024-01-18",
        diagnosis: "Test_Hypertension",
        medications: "AssessmentDrug 20mg",
      },
      expected: { risk: 1, fever: false, data_quality: true },
    },
    {
      input: {
        patient_id: "DEMO005",
        name: "DataTest, Charlie",
        age: 28,
        gender: "M",
        blood_pressure: "N/A",
        temperature: 101.8,
        visit_date: "2024-01-19",
        diagnosis: "Fever_Assessment",
        medications: "TestFlu 75mg",
      },
      expected: { risk: 2, fever: true, data_quality: true },
    },
    {
      input: {
        patient_id: "DEMO006",
        name: "EdgeCase, Diana",
        age: 73,
        gender: "F",
        blood_pressure: "130/85",
        temperature: 96.2,
        visit_date: "2024-01-20",
        diagnosis: "Elderly_Checkup",
        medications: "DemoAspirin 81mg daily",
      },
      expected: { risk: 4, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO007",
        name: "ErrorTest, Frank",
        age: 41,
        gender: "M",
        blood_pressure: "150/95",
        temperature: "TEMP_ERROR",
        visit_date: "2024-01-21",
        diagnosis: "High_Fever",
        medications: "TestAntibiotic 500mg TID",
      },
      expected: { risk: 4, fever: false, data_quality: true },
    },
    {
      input: {
        patient_id: "DEMO008",
        name: "BoundaryCase, Grace",
        age: 59,
        gender: "F",
        blood_pressure: "125/82",
        temperature: 102.3,
        visit_date: "2024-01-22",
        diagnosis: "Severe_Fever",
        medications: "AssessmentMed 850mg BID",
      },
      expected: { risk: 5, fever: true, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO009",
        name: "StressTest, Henry",
        age: 36,
        gender: "M",
        blood_pressure: "135/88",
        temperature: 100.1,
        visit_date: "2024-01-23",
        diagnosis: "Mild_Fever",
        medications: "DemoMed 50mg",
      },
      expected: { risk: 3, fever: true, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO010",
        name: "FinalTest, Ivy",
        age: 48,
        gender: "F",
        blood_pressure: "145/92",
        temperature: 98.1,
        visit_date: "2024-01-24",
        diagnosis: "Assessment_Complete",
        medications: "n/a",
      },
      expected: { risk: 4, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO012",
        name: "ExtremeCase, Mary",
        age: 89,
        gender: "F",
        blood_pressure: "180/110",
        temperature: 103.2,
        visit_date: "2024-01-25",
        diagnosis: "Critical_Assessment",
        medications: "MaxDose 100mg QID",
      },
      expected: { risk: 7, fever: true, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO013",
        name: "Normal, Sarah",
        age: 32,
        gender: "F",
        blood_pressure: "118/78",
        temperature: 98.7,
        visit_date: "2024-01-26",
        diagnosis: "Annual_Physical",
        medications: "Multivitamin daily",
      },
      expected: { risk: 0, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO014",
        name: "Healthy, Mike",
        age: 29,
        gender: "M",
        blood_pressure: "115/75",
        temperature: 98.3,
        visit_date: "2024-01-27",
        diagnosis: "Sports_Physical",
        medications: "n/a",
      },
      expected: { risk: 0, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO015",
        name: "Athlete, Lisa",
        age: 26,
        gender: "F",
        blood_pressure: "108/68",
        temperature: 97.9,
        visit_date: "2024-01-28",
        diagnosis: "Pre_Competition",
        medications: "Protein supplements",
      },
      expected: { risk: 0, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO016",
        name: "Hypertensive, Robert",
        age: 55,
        gender: "M",
        blood_pressure: "160/100",
        temperature: 98.5,
        visit_date: "2024-01-29",
        diagnosis: "Stage2_Hypertension",
        medications: "Lisinopril 20mg, Hydrochlorothiazide 25mg",
      },
      expected: { risk: 4, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO017",
        name: "Borderline, Karen",
        age: 49,
        gender: "F",
        blood_pressure: "139/89",
        temperature: 98.8,
        visit_date: "2024-01-30",
        diagnosis: "Stage1_Hypertension",
        medications: "Amlodipine 5mg",
      },
      expected: { risk: 3, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO018",
        name: "Elevated, Tom",
        age: 42,
        gender: "M",
        blood_pressure: "128/75",
        temperature: 99,
        visit_date: "2024-01-31",
        diagnosis: "Elevated_BP",
        medications: "Lifestyle modifications",
      },
      expected: { risk: 2, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO019",
        name: "Senior, Betty",
        age: 78,
        gender: "F",
        blood_pressure: "155/95",
        temperature: 97.8,
        visit_date: "2024-02-01",
        diagnosis: "Geriatric_Care",
        medications: "Multiple daily meds",
      },
      expected: { risk: 5, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO020",
        name: "Elderly, Walter",
        age: 82,
        gender: "M",
        blood_pressure: "165/88",
        temperature: 98.1,
        visit_date: "2024-02-02",
        diagnosis: "Hypertension_Elderly",
        medications: "Losartan 100mg, Metoprolol 50mg",
      },
      expected: { risk: 5, fever: false, data_quality: false },
    },
    {
      input: {
        patient_id: "DEMO021",
        name: "Fever, Amanda",
        age: 35,
        gender: "F",
        blood_pressure: "125/80",
        temperature: 101.5,
        visit_date: "2024-02-03",
        diagnosis: "Viral_Infection",
        medications: "Acetaminophen 650mg",
      },
      expected: { risk: 4, fever: true, data_quality: false },
    },
  ];

  for (const test_case of TEST_CASES) {
    const risk = total_risk(test_case.input);
    const fever = temperature_risk(test_case.input) !== 0;
    const data_quality =
      !has_blood_pressure(test_case.input) ||
      !has_temperature(test_case.input) ||
      !has_age(test_case.input);

    if (
      risk !== test_case.expected.risk ||
      fever !== test_case.expected.fever ||
      data_quality !== test_case.expected.data_quality
    ) {
      console.error(
        `${JSON.stringify(test_case.input)} => ${JSON.stringify({
          risk,
          fever,
          data_quality,
        })} !== ${JSON.stringify(test_case.expected)}`,
      );
    }
  }
}

function test() {
  test_blood_pressure_risk();
  test_temperature_risk();
  test_age_risk();
  test_samples();
}

/**
 * @param {Patient} patient
 * @returns {number}
 */
function total_risk(patient) {
  return (
    blood_pressure_risk(patient) + temperature_risk(patient) + age_risk(patient)
  );
}

/**
 * @param {Patient} patient
 * @returns {Array.<('high_risk'|'fever'|'data_quality')>}
 */
function process_patient(patient) {
  const flags = [];

  if (total_risk(patient) >= 4) {
    flags.push("high_risk");
  }
  if (temperature_risk(patient) !== 0) {
    flags.push("fever");
  }
  if (
    !has_blood_pressure(patient) ||
    !has_temperature(patient) ||
    !has_age(patient)
  ) {
    flags.push("data_quality");
  }

  return flags;
}

function wait(timeout) {
  return new Promise((resolve) => {
    setTimeout(resolve, timeout);
  });
}

async function* fetch_all_patients() {
  let page = 1;
  let has_next = true;
  let backoff = 1;

  while (has_next) {
    const response = await fetch(
      `https://assessment.ksensetech.com/api/patients?page=${page}`,
      {
        method: "GET",
        headers: {
          "x-api-key": API_KEY,
        },
      },
    );

    // retry with increasing delays between requests
    if (!response.ok) {
      console.error(`Error ${response.status}; Backing off for ${backoff}ms`);
      await wait(backoff);
      has_next = true;
      backoff *= 10;
      if (backoff > ONE_HOUR) {
        backoff = ONE_HOUR;
      }
      continue;
    }

    backoff = 1;

    const body = await response.json();

    if (body && "pagination" in body && "hasNext" in body.pagination) {
      has_next = !!body.pagination.hasNext;
      page += 1;
    } else {
      // malformed response - assume past-the-end error
      has_next = false;
    }

    if (body && "data" in body) {
      for (const patient of body.data) {
        yield patient;
      }
    } else {
      // malformed response - assume past-the-end error
      has_next = false;
    }
  }
}

async function process_all_patients() {
  const high_risk_patients = [];
  const fever_patients = [];
  const data_quality_issues = [];

  for await (const patient of fetch_all_patients()) {
    const flags = process_patient(patient);
    console.log(`${JSON.stringify(patient)} => ${JSON.stringify(flags)}`);

    if (flags.includes("high_risk")) {
      high_risk_patients.push(patient.patient_id);
    }
    if (flags.includes("fever")) {
      fever_patients.push(patient.patient_id);
    }
    if (flags.includes("data_quality")) {
      data_quality_issues.push(patient.patient_id);
    }
  }

  return {
    high_risk_patients,
    fever_patients,
    data_quality_issues,
  };
}

async function submit(results) {
  await fetch("https://assessment.ksensetech.com/api/submit-assessment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": API_KEY,
    },
    body: JSON.stringify(results),
  })
    .then((response) => response.json())
    .then((data) => {
      console.log("Assessment Results:", JSON.stringify(data, undefined, 2));
    });
}

async function main() {
  if (typeof API_KEY === "undefined") {
    console.error(
      "API key not found, please set the API_KEY environment variable",
    );
    process.exit(1);
  }
  console.log(API_KEY);

  if (process.env["UNIT_TEST"] !== undefined) {
    test();
  }

  //const results = await process_all_patients();

  //submit(results);
}

await main();

/*

*/
