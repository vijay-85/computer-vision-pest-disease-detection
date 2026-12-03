# --------------------------------------------------
# AgroVision - Crop-Specific Disease Information
# --------------------------------------------------

crop_disease_information = {

    # ================= TOMATO =================

    "tomato": {

        "Bacterial_Spot": {
            "description": "Bacterial Spot is a bacterial disease affecting tomato leaves, stems and fruits.",
            "symptoms": [
                "Small dark spots on leaves",
                "Yellowing around infected areas",
                "Dark lesions on stems and fruits"
            ],
            "recommendations": [
                "Remove severely infected plant material.",
                "Avoid overhead watering.",
                "Maintain proper plant spacing.",
                "Use disease-free seeds and healthy seedlings."
            ]
        },

        "Early_Blight": {
            "description": "Early Blight is a fungal disease commonly affecting older tomato leaves.",
            "symptoms": [
                "Brown circular spots with concentric rings",
                "Yellowing around affected leaves",
                "Premature drying of lower leaves"
            ],
            "recommendations": [
                "Remove heavily infected leaves.",
                "Avoid watering directly over foliage.",
                "Maintain proper plant spacing.",
                "Consult an agricultural expert about suitable treatment."
            ]
        },

        "Healthy": {
            "description": "The model classified the image as showing a healthy tomato leaf.",
            "symptoms": [
                "No target disease symptoms detected by the model."
            ],
            "recommendations": [
                "Continue regular crop monitoring.",
                "Maintain proper irrigation and nutrition.",
                "Inspect leaves regularly."
            ]
        },

        "Late_Blight": {
            "description": "Late Blight is a serious disease caused by a fungus-like organism that can rapidly damage tomato plants.",
            "symptoms": [
                "Irregular dark or water-soaked leaf lesions",
                "Brown areas on infected leaves",
                "Possible white growth under humid conditions"
            ],
            "recommendations": [
                "Remove severely infected plant material.",
                "Avoid overhead irrigation.",
                "Reduce prolonged leaf wetness.",
                "Seek local agricultural advice promptly."
            ]
        },

        "Leaf_Mold": {
            "description": "Leaf Mold is a fungal disease that commonly develops under humid conditions.",
            "symptoms": [
                "Yellow patches on upper leaf surfaces",
                "Olive-green or grayish growth underneath leaves",
                "Leaf drying in severe cases"
            ],
            "recommendations": [
                "Improve air circulation around plants.",
                "Avoid excessive humidity and leaf wetness.",
                "Remove severely affected leaves.",
                "Monitor plants regularly."
            ]
        },

        "Spider_Mites": {
            "description": "Spider mites are tiny pests that feed on plant cells and damage tomato foliage.",
            "symptoms": [
                "Tiny pale spots on leaves",
                "Yellow or bronze discoloration",
                "Fine webbing on heavily affected plants"
            ],
            "recommendations": [
                "Inspect the undersides of leaves.",
                "Remove heavily infested plant material.",
                "Monitor pest populations regularly.",
                "Consult an agricultural expert."
            ]
        },

        "Tuta_Absoluta": {
            "description": "Tuta absoluta is a moth pest whose larvae feed on tomato leaves, stems and fruits.",
            "symptoms": [
                "Irregular tunnels or mines in leaves",
                "Damaged leaf tissue",
                "Possible holes and galleries in fruits"
            ],
            "recommendations": [
                "Inspect leaves and fruits regularly.",
                "Remove infested plant parts.",
                "Use appropriate pest monitoring methods.",
                "Seek local agricultural guidance."
            ]
        },

        "White_Flies": {
            "description": "Whiteflies are small sap-feeding insects that affect tomato plants.",
            "symptoms": [
                "Small white insects underneath leaves",
                "Yellowing of leaves",
                "Sticky honeydew on plant surfaces"
            ],
            "recommendations": [
                "Inspect the undersides of leaves.",
                "Monitor whitefly populations.",
                "Remove heavily infested plant material.",
                "Consult an agricultural expert."
            ]
        }
    },

    # ================= POTATO =================

    "potato": {

        "Early_Blight": {
            "description": "Early Blight in potato is a fungal disease that commonly affects older leaves.",
            "symptoms": [
                "Dark circular leaf spots",
                "Concentric ring patterns",
                "Yellowing and drying of leaves"
            ],
            "recommendations": [
                "Remove heavily infected foliage.",
                "Maintain proper plant spacing.",
                "Avoid prolonged leaf wetness.",
                "Use healthy planting material."
            ]
        },

        "Healthy": {
            "description": "The model classified the image as showing a healthy potato leaf.",
            "symptoms": [
                "No target disease symptoms detected by the model."
            ],
            "recommendations": [
                "Continue regular crop monitoring.",
                "Maintain balanced irrigation and nutrition.",
                "Inspect plants regularly."
            ]
        },

        "Late_Blight": {
            "description": "Late Blight is a destructive potato disease that can spread rapidly in cool and humid conditions.",
            "symptoms": [
                "Dark water-soaked patches on leaves",
                "Brown or black leaf lesions",
                "Possible white growth under leaves"
            ],
            "recommendations": [
                "Remove severely infected plant material.",
                "Avoid excessive moisture on foliage.",
                "Monitor nearby plants.",
                "Consult an agricultural expert promptly."
            ]
        }
    },

    # ================= MAIZE =================

    "maize": {

        "Fall_Army_Worm": {
            "description": "Fall Armyworm is an insect pest that damages maize leaves and growing points.",
            "symptoms": [
                "Irregular holes in leaves",
                "Ragged leaf edges",
                "Visible feeding damage and frass in the whorl"
            ],
            "recommendations": [
                "Inspect maize whorls regularly.",
                "Monitor pest activity.",
                "Remove heavily damaged plant material where appropriate.",
                "Seek local agricultural guidance."
            ]
        },

        "Healthy": {
            "description": "The model classified the image as showing a healthy maize leaf.",
            "symptoms": [
                "No target condition symptoms detected by the model."
            ],
            "recommendations": [
                "Continue regular crop monitoring.",
                "Maintain appropriate irrigation and nutrition.",
                "Inspect leaves regularly."
            ]
        },

        "Herbicide_Burn": {
            "description": "Herbicide Burn refers to leaf injury that may occur following exposure to an unsuitable herbicide or application conditions.",
            "symptoms": [
                "Leaf discoloration",
                "Brown or scorched leaf edges",
                "Visible leaf damage or deformation"
            ],
            "recommendations": [
                "Review recent herbicide application records.",
                "Check application instructions.",
                "Avoid additional chemical applications until the cause is assessed.",
                "Consult an agricultural expert."
            ]
        },

        "Multiple": {
            "description": "The model classified the maize image into a category representing multiple conditions or symptoms.",
            "symptoms": [
                "More than one type of visible leaf damage may be present.",
                "Symptoms may vary between affected leaves."
            ],
            "recommendations": [
                "Inspect the entire plant carefully.",
                "Capture clear photographs of affected areas.",
                "Check for pests, nutrient problems and environmental stress.",
                "Consult an agricultural expert."
            ]
        },

        "Zinc_Deficiency": {
            "description": "Zinc Deficiency is a nutritional disorder that can affect maize growth and leaf development.",
            "symptoms": [
                "Pale or yellowish bands on leaves",
                "Reduced plant growth",
                "Discoloration of younger leaves"
            ],
            "recommendations": [
                "Check soil nutrient status.",
                "Consider soil testing to confirm zinc availability.",
                "Follow locally recommended nutrient management practices.",
                "Consult an agricultural expert before applying fertilizers."
            ]
        }
    }
}


# --------------------------------------------------
# Helper function
# --------------------------------------------------

def get_disease_information(crop, condition):

    crop = crop.lower().strip()

    return crop_disease_information.get(
        crop, {}
    ).get(
        condition,
        {
            "description": "Detailed information is not currently available.",
            "symptoms": [],
            "recommendations": [
                "Consult a qualified agricultural expert."
            ]
        }
    )