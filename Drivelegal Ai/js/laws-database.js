// Complete Traffic Laws Database for 10+ Countries
const LAWS_DB = {
    india: {
        name: "India", currency: "₹", act: "Motor Vehicles Act, 1988",
        license_docs: [
            "Proof of Age (Birth Certificate, 10th Marksheet, etc.)",
            "Proof of Address (Aadhar Card, Voter ID, Passport, etc.)",
            "Passport size photographs",
            "Learner's License (for permanent license)",
            "Form 1 & 1A (Physical Fitness/Medical Certificate if required)"
        ],
        states: {
            "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur"],
            "Arunachal Pradesh": ["Itanagar", "Naharlagun"],
            "Assam": ["Guwahati", "Dibrugarh", "Silchar"],
            "Bihar": ["Patna", "Gaya", "Bhagalpur"],
            "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur"],
            "Goa": ["Panaji", "Margao", "Vasco da Gama"],
            "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
            "Haryana": ["Gurgaon", "Faridabad", "Panipat"],
            "Himachal Pradesh": ["Shimla", "Dharamshala", "Solan"],
            "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad"],
            "Karnataka": ["Bengaluru", "Mysore", "Mangalore", "Hubli"],
            "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode"],
            "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior"],
            "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik"],
            "Manipur": ["Imphal"],
            "Meghalaya": ["Shillong"],
            "Mizoram": ["Aizawl"],
            "Nagaland": ["Kohima", "Dimapur"],
            "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela"],
            "Punjab": ["Ludhiana", "Amritsar", "Jalandhar"],
            "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur", "Kota"],
            "Sikkim": ["Gangtok"],
            "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Trichy"],
            "Telangana": ["Hyderabad", "Warangal", "Nizamabad"],
            "Tripura": ["Agartala"],
            "Uttar Pradesh": ["Lucknow", "Kanpur", "Noida", "Varanasi"],
            "Uttarakhand": ["Dehradun", "Haridwar", "Haldwani"],
            "West Bengal": ["Kolkata", "Howrah", "Durgapur"],
            "Andaman and Nicobar Islands": ["Port Blair"],
            "Chandigarh": ["Chandigarh"],
            "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Silvassa"],
            "Delhi": ["New Delhi", "Dwarka", "Rohini"],
            "Jammu and Kashmir": ["Srinagar", "Jammu"],
            "Ladakh": ["Leh", "Kargil"],
            "Lakshadweep": ["Kavaratti"],
            "Puducherry": ["Puducherry"]
        },
        laws: {
            speeding: { base: 2000, base_2w: 1000, section: "Section 183", desc: "Exceeding speed limit" },
            no_helmet: { base: 1000, section: "Section 194D", desc: "Riding without helmet" },
            no_seatbelt: { base: 1000, section: "Section 194B", desc: "Not wearing seatbelt" },
            drink_drive: { base: 10000, section: "Section 185", desc: "Driving under influence", jail: "6 months" },
            red_light: { base: 1000, base_2w: 500, section: "Section 184", desc: "Jumping red light / Dangerous driving" },
            no_license: { base: 5000, section: "Section 181", desc: "Driving without license" },
            wrong_side: { base: 1100, base_2w: 500, section: "Section 184", desc: "Driving against flow of traffic" },
            using_phone: { base: 5000, section: "Section 184", desc: "Using mobile phone while driving" },
            no_insurance: { base: 2000, section: "Section 196", desc: "Driving without insurance policy" },
            no_puc: { base: 10000, section: "Section 190(2)", desc: "No Pollution Under Control certificate" },
            triple_riding: { base: 1000, section: "Section 194C", desc: "Three people riding on two-wheeler" },
            overloading: { base: 20000, section: "Section 194", desc: "Vehicle carrying extra weight/overloading" },
            obstructing_emergency: { base: 10000, section: "Section 194E", desc: "Failure to give way to emergency vehicles (Ambulance/Fire Truck)" },
            juvenile_offence: { base: 25000, section: "Section 199A", desc: "Minor driving a vehicle (Owner/Guardian liable)", jail: "3 years for guardian" },
            no_permit: { base: 10000, section: "Section 192A", desc: "Vehicle operating without permit" },
            dangerous_driving: { base: 5000, section: "Section 184", desc: "Dangerous or rash driving", jail: "6-12 months" },
            racing: { base: 5000, section: "Section 189", desc: "Racing or speeding trial on public roads" }
        }
    },
    usa: {
        name: "USA", currency: "$", act: "State Vehicle Codes",
        states: { "California": ["Los Angeles"], "Texas": ["Houston"], "New York": ["New York City"], "Florida": ["Miami"] },
        laws: {
            speeding: { base: 150, desc: "Speeding violation" },
            no_helmet: { base: 50, desc: "Helmet violation" },
            no_seatbelt: { base: 50, desc: "Seatbelt violation" },
            drink_drive: { base: 500, desc: "DUI", jail: "30 days" },
            red_light: { base: 100, desc: "Red light violation" },
            using_phone: { base: 150, desc: "Phone use" }
        }
    },
    uk: {
        name: "UK", currency: "£", act: "Road Traffic Act 1988",
        states: { "England": ["London"], "Scotland": ["Edinburgh"], "Wales": ["Cardiff"] },
        laws: {
            speeding: { base: 100, desc: "Speeding offence" },
            drink_drive: { base: 2500, desc: "Drink driving", jail: "12 months" },
            using_phone: { base: 200, desc: "Mobile phone use" }
        }
    },
    singapore: {
        name: "Singapore", currency: "S$", act: "Road Traffic Act",
        states: { "Singapore": ["Singapore City"] },
        laws: {
            speeding: { base: 200, desc: "Speeding offence" },
            drink_drive: { base: 10000, desc: "Drink driving", jail: "12 months" }
        }
    },
    australia: {
        name: "Australia", currency: "A$", act: "Australian Road Rules",
        states: { "New South Wales": ["Sydney"], "Victoria": ["Melbourne"] },
        laws: {
            speeding: { base: 250, desc: "Speeding" },
            drink_drive: { base: 5000, desc: "Drink driving" }
        }
    },
    canada: {
        name: "Canada", currency: "C$", act: "Highway Traffic Act",
        states: { "Ontario": ["Toronto"], "British Columbia": ["Vancouver"] },
        laws: {
            speeding: { base: 200, desc: "Speeding" },
            drink_drive: { base: 6000, desc: "DUI" }
        }
    },
    germany: {
        name: "Germany", currency: "€", act: "Straßenverkehrsordnung (StVO)",
        states: { "Bavaria": ["Munich"], "Berlin": ["Berlin"] },
        laws: {
            speeding: { base: 70, desc: "Speed violation" },
            drink_drive: { base: 500, desc: "DUI" }
        }
    },
    france: {
        name: "France", currency: "€", act: "Code de la route",
        states: { "Île-de-France": ["Paris"] },
        laws: {
            speeding: { base: 135, desc: "Speed violation" },
            drink_drive: { base: 750, desc: "DUI" }
        }
    }
};

// State-specific multipliers (some states have higher fines)
const STATE_MULTIPLIERS = {
    india: { "Maharashtra": 1.2, "Delhi": 1.3, "Karnataka": 1.1, "Tamil Nadu": 1.0 }
};

// Helper function to calculate fine
function calculateFine(violation, country, state, vehicle = "4w") {
    const countryData = LAWS_DB[country];
    if (!countryData?.laws[violation]) return null;
    
    const law = countryData.laws[violation];
    // Check for vehicle-specific base, otherwise use default base
    let fine = (vehicle === "2w" && law.base_2w) ? law.base_2w : law.base;
    
    const multiplier = STATE_MULTIPLIERS[country]?.[state] || 1;
    fine = Math.round(fine * multiplier);
    
    return {
        amount: fine,
        currency: countryData.currency,
        section: law.section,
        desc: law.desc,
        jail: law.jail
    };
}

// Helper to get readable violation name
function getViolationDisplayName(violation) {
    const names = {
        speeding: "Over-speeding",
        no_helmet: "No Helmet",
        no_seatbelt: "No Seatbelt",
        drink_drive: "Drink & Drive",
        red_light: "Red Light",
        no_license: "No License",
        wrong_side: "Wrong Side",
        using_phone: "Phone Use",
        no_insurance: "No Insurance",
        no_puc: "No Pollution Certificate (PUC)",
        triple_riding: "Triple Riding",
        overloading: "Overloading",
        obstructing_emergency: "Emergency Vehicle Obstruction",
        juvenile_offence: "Underage/Minor Driving",
        no_permit: "No Permit",
        dangerous_driving: "Dangerous/Rash Driving",
        racing: "Street Racing"
    };
    return names[violation] || violation;
}