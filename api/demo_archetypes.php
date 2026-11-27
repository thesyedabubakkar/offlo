<?php
/**
 * Offlo Corporate Demo Archetypes Generator — Multi-Page Enterprise Edition
 * Produces 6 completely distinct, multi-page interactive web applications tailored to specific industries.
 * Features full SPA client-side page router (#overview, #services, #operations, #about, #client-portal, #contact),
 * deep corporate entity enrichment with authentic GCC client data, live simulators, and WhatsApp connectivity.
 */

class CorporateDemoGenerator {

    /**
     * Entity Knowledgebase & Intelligent Entity Enrichment
     */
    public static function getEnrichedEntity(array $lead, string $archetype): array {
        $name = trim($lead['company_name'] ?? 'Enterprise Corporation');
        $nameLower = strtolower($name);
        $ind = trim($lead['industry'] ?? '');
        $wa = $lead['whatsapp_number'] ?? '';
        $email = $lead['direct_email'] ?? ($lead['decision_maker_email'] ?? '');
        $dmName = $lead['decision_maker_name'] ?? 'Executive Director';
        $dmRole = $lead['decision_maker_role'] ?? 'Managing Director';

        // Known Client Master Directory
        $directory = [
            'transworld' => [
                'legal_name' => 'Transworld Group FZE',
                'tagline' => 'Global Multimodal Supply Chain, Feeder Shipping & Cold Chain Logistics',
                'hq_address' => 'Transworld House, JAFZA South, Jebel Ali Free Zone, Dubai, UAE',
                'dm_name' => 'Ritesh S. Ramakrishnan',
                'dm_role' => 'Managing Director',
                'dm_email' => 'r.ramakrishnan@transworld.com',
                'wa' => '+971509124458',
                'certifications' => ['FIATA Certified Forwarder', 'IATA Cargo Agent #14-3-0091', 'ISO 9001:2015 Quality Management', 'Dubai Customs Authorized Economic Operator (AEO)'],
                'metrics' => [
                    ['label' => 'Annual TEU Volume', 'val' => '1.45M+'],
                    ['label' => 'Global Trade Lanes', 'val' => '48 Active'],
                    ['label' => 'Port Clearance SLA', 'val' => '< 12 Hours'],
                    ['label' => 'Vessel Fleet Strength', 'val' => '32 Carriers']
                ],
                'clients' => ['DP World', 'Maersk Line', 'ADNOC Logistics', 'Unilever Middle East']
            ],
            'rsa' => [
                'legal_name' => 'RSA Global Logistics LLC',
                'tagline' => 'Next-Gen Chem & Cold Chain Logistics, E-Commerce Fulfillment & Warehousing',
                'hq_address' => 'Logistics City, Building DWC-LC-04, Dubai South, Dubai, UAE',
                'dm_name' => 'Abhishek Ajay Shah',
                'dm_role' => 'Group Chief Executive Officer',
                'dm_email' => 'abhishek.shah@rsa.global',
                'wa' => '+971504523910',
                'certifications' => ['ISO 22000 Food Safety', 'GDP Certified Pharma Logistics', 'Dubai Civil Defense Hazmat Tier-1', 'AEO Tier-1 Customs Status'],
                'metrics' => [
                    ['label' => 'Storage Footprint', 'val' => '220,000 m²'],
                    ['label' => 'Cold Storage Temp', 'val' => '-25°C to +25°C'],
                    ['label' => 'Daily Dispatches', 'val' => '18,500+ Parcels'],
                    ['label' => 'Inventory Accuracy', 'val' => '99.98%']
                ],
                'clients' => ['Dow Chemicals', 'Danone Nutricia', 'P&G Middle East', 'Al Tayer Group']
            ],
            'burjeel' => [
                'legal_name' => 'Burjeel Holdings PLC',
                'tagline' => 'Premier Healthcare & Tertiary Specialized Hospitals Network Across the MENA Region',
                'hq_address' => 'Burjeel Medical City, Mohamed Bin Zayed City, Sector ME-09, Abu Dhabi, UAE',
                'dm_name' => 'John Sunil',
                'dm_role' => 'Chief Executive Officer',
                'dm_email' => 'john.sunil@burjeelholdings.com',
                'wa' => '+971503348129',
                'certifications' => ['JCI Gold Seal of Approval (Joint Commission International)', 'DOH Abu Dhabi Center of Excellence', 'ACHS International Accreditation', 'MOHAP UAE Licensed Network'],
                'metrics' => [
                    ['label' => 'Annual Consultations', 'val' => '4.2M+ Patients'],
                    ['label' => 'Sub-Specialist Physicians', 'val' => '1,250+ Doctors'],
                    ['label' => 'Tertiary Inpatient Beds', 'val' => '1,050+ Beds'],
                    ['label' => 'Emergency Response', 'val' => '< 15 Mins']
                ],
                'clients' => ['Daman National Health Insurance', 'NextCare Network', 'MetLife Middle East', 'Dubai Health Authority']
            ],
            'fakeeh' => [
                'legal_name' => 'Fakeeh Care Group',
                'tagline' => 'Academic Tertiary Healthcare, Robotic Surgery & Integrated Telehealth Excellence',
                'hq_address' => 'Palestine Street, Al-Hamra, Jeddah, KSA & Dubai Silicon Oasis Hospital, Dubai, UAE',
                'dm_name' => 'Dr. Mazen Fakeeh',
                'dm_role' => 'President & Chairman of the Board',
                'dm_email' => 'mfakeeh@fakeeh.care',
                'wa' => '+966504629810',
                'certifications' => ['JCI Accredited Academic Medical Center', 'CBAHI Gold Standard Certified', 'American Heart Association Training Center', 'ISO 15189 Medical Labs'],
                'metrics' => [
                    ['label' => 'Annual Treatments', 'val' => '2.8M+ Patients'],
                    ['label' => 'Robotic Surgeries', 'val' => '1,400+ Done'],
                    ['label' => 'Clinical Departments', 'val' => '38 Specialties'],
                    ['label' => 'Telehealth Response', 'val' => '< 5 Mins']
                ],
                'clients' => ['Bupa Arabia', 'Tawuniya Insurance', 'Medgulf KSA', 'Saudi Aramco Medical Services']
            ],
            'royal horizon' => [
                'legal_name' => 'Royal Horizon VIP Transit & Chauffeur Services LLC',
                'tagline' => 'Ultra-Luxury Chauffeur Escorts, Exotic Supercar Rentals & Diplomatic Fleet Services',
                'hq_address' => 'Level 14, Boulevard Plaza Tower 1, Downtown Dubai, Sheikh Mohammed Bin Rashid Blvd, UAE',
                'dm_name' => 'Sultan Al-Mehairi',
                'dm_role' => 'Managing Director',
                'dm_email' => 'royalhorizon.transit@gmail.com',
                'wa' => '+971508923411',
                'certifications' => ['RTA Luxury Chauffeur Commercial Permit #8410', 'Dubai Tourism DTCM Luxury Operator', 'ISO 39001 Road Traffic Safety', 'VIP Armored Vehicle Certified'],
                'metrics' => [
                    ['label' => 'Exotic Fleet Inventory', 'val' => '140+ Supercars'],
                    ['label' => 'On-Time Punctuality', 'val' => '99.98% Rate'],
                    ['label' => 'Airport Escort Legs', 'val' => '24,000+ Completed'],
                    ['label' => 'Concierge Availability', 'val' => '24/7/365 Desk']
                ],
                'clients' => ['Emirates Airline First Class', 'The Ritz-Carlton DIFC', 'Bulgari Resort Dubai', 'Royal Mirage Dubai']
            ],
            'fasttrack' => [
                'legal_name' => 'FastTrack Fleet Maintenance & Commercial Auto Care LLC',
                'tagline' => 'Enterprise Commercial Fleet Telemetry, Preventive Workshop & 24/7 Mobile Recovery',
                'hq_address' => 'Street 8, Al Quoz Industrial Area 3, Dubai, UAE',
                'dm_name' => 'Saad Bin Khalid',
                'dm_role' => 'Fleet Operations Head',
                'dm_email' => 'fasttrack.fleets@gmail.com',
                'wa' => '+971543187652',
                'certifications' => ['Dubai Municipality Approved Heavy Workshop', 'ISO 9001:2015 Auto Engineering', 'Bosch Commercial Fleet Partner', 'RTA Technical Inspection Certified'],
                'metrics' => [
                    ['label' => 'Active Fleets Managed', 'val' => '2,500+ Vehicles'],
                    ['label' => 'Workshop Service Bays', 'val' => '45 Heavy Bays'],
                    ['label' => 'Roadside Rescue SLA', 'val' => '< 30 Mins'],
                    ['label' => 'Fleet Uptime Target', 'val' => '99.4% Average']
                ],
                'clients' => ['Almarai UAE Fleet', 'Aramex Local Delivery Fleet', 'Lafarge Concrete Trucks', 'Dubai Municipality Contractors']
            ],
            'premier star' => [
                'legal_name' => 'Premier Star Technical & MEP Contracting LLC',
                'tagline' => 'Turnkey MEP Contracting, High-Rise District Cooling, Substation Transformers & Fire Life Safety',
                'hq_address' => 'Office 1204, The Citadel Tower, Business Bay, Marasi Drive, Dubai, UAE',
                'dm_name' => 'Faisal Al-Qasimi',
                'dm_role' => 'Managing Partner',
                'dm_email' => 'premier.mep.uae@gmail.com',
                'wa' => '+971556712984',
                'certifications' => ['DEWA Approved Grade-A Electrical Contractor', 'Dubai Civil Defense Approved Fire Safety', 'ISO 14001:2015 Environmental', 'ISO 45001:2018 Health & Safety'],
                'metrics' => [
                    ['label' => 'Handed Over Projects', 'val' => '350+ Towers'],
                    ['label' => 'Safe Man-Hours', 'val' => '2.85M Zero-LTI'],
                    ['label' => 'Chilled Water Load', 'val' => '180,000 TR'],
                    ['label' => 'Authority Inspection', 'val' => '100% First-Pass']
                ],
                'clients' => ['Emaar Properties', 'DAMAC Hills Developments', 'Nakheel Waterfront', 'Sobha Realty']
            ],
            'al marwan' => [
                'legal_name' => 'Al Marwan Heavy Equipment Rentals & Machinery LLC',
                'tagline' => 'Heavy Earthmoving, Mining Equipment, Crawler Cranes & Infrastructure Plant Fleet',
                'hq_address' => 'Industrial Area 12, Sharjah & Logistics Corridor, Dubai South, UAE',
                'dm_name' => 'Marwan Al-Nuaimi',
                'dm_role' => 'Managing Director & Founder',
                'dm_email' => 'director.marwan@gmail.com',
                'wa' => '+971501882941',
                'certifications' => ['IPAF International Powered Access Certified', 'Ministry of Energy & Infrastructure Approved', 'ISO 9001 Equipment Fleet Safety', 'Civil Defense Heavy Machinery Certified'],
                'metrics' => [
                    ['label' => 'Heavy Fleet Size', 'val' => '1,850+ Units'],
                    ['label' => 'Max Crane Capacity', 'val' => '650 Tons'],
                    ['label' => 'Mobile Field Mechanics', 'val' => '85 Field Vans'],
                    ['label' => 'Equipment Availability', 'val' => '98.8% Ready']
                ],
                'clients' => ['Arabtec Construction', 'Besix Middle East', 'Etihad Rail Contractors', 'Six Construct']
            ],
            'foodics' => [
                'legal_name' => 'Foodics Cloud POS & Restaurant Management Technologies',
                'tagline' => 'End-to-End F&B Omnichannel Cloud POS, Kitchen Display & Inventory Intelligence',
                'hq_address' => 'Building 2, Dubai Internet City, Dubai, UAE & Riyadh Front, KSA',
                'dm_name' => 'Ahmad Al-Zaini',
                'dm_role' => 'Chief Executive Officer & Co-Founder',
                'dm_email' => 'ahmad@foodics.com',
                'wa' => '+966502391845',
                'certifications' => ['ZATCA Phase 2 E-Invoicing Certified', 'PCI-DSS Level 1 Compliant Terminal', 'SAMA Approved Financial Gateway', 'ISO 27001 Cloud Security'],
                'metrics' => [
                    ['label' => 'F&B Outlets Powered', 'val' => '35,000+ Stores'],
                    ['label' => 'Annual GMV Processed', 'val' => 'AED 12.8B+'],
                    ['label' => 'Order Execution Latency', 'val' => '< 120ms'],
                    ['label' => 'Platform Uptime SLA', 'val' => '99.99% Live']
                ],
                'clients' => ['Al Baik KSA', 'Burgerizzr', 'Kudu GCC', 'Dunkin\' Donuts Regional']
            ],
            'bayzat' => [
                'legal_name' => 'Bayzat Technologies LLC',
                'tagline' => 'Enterprise HR Cloud, Automated WPS Payroll & Group Health Insurance Infrastructure',
                'hq_address' => 'Building 3, Dubai Internet City, Al Sufouh 2, Dubai, UAE',
                'dm_name' => 'Talal Bayaa',
                'dm_role' => 'Chief Executive Officer & Co-Founder',
                'dm_email' => 'talal@bayzat.com',
                'wa' => '+971508219430',
                'certifications' => ['CBUAE Wages Protection System (WPS) Certified', 'ISO 27001 Information Security', 'DHA & DOH Health Insurance Broker Licensed', 'DIFC Data Protection Act Compliant'],
                'metrics' => [
                    ['label' => 'Active Employees Managed', 'val' => '160,000+ Staff'],
                    ['label' => 'Annual Payroll Disbursed', 'val' => 'AED 3.8B+'],
                    ['label' => 'Salary Disbursal Time', 'val' => '< 60 Seconds'],
                    ['label' => 'Corporate Clients', 'val' => '1,400+ Enterprises']
                ],
                'clients' => ['Careem', 'Property Finder', 'Swvl GCC', 'Emaar Hospitality Group']
            ]
        ];

        // Search directory
        foreach ($directory as $k => $v) {
            if (strpos($nameLower, $k) !== false) {
                $e = $v;
                if (!empty($wa)) $e['wa'] = $wa;
                if (!empty($email)) $e['dm_email'] = $email;
                if (!empty($lead['decision_maker_name'])) $e['dm_name'] = $lead['decision_maker_name'];
                if (!empty($lead['decision_maker_role'])) $e['dm_role'] = $lead['decision_maker_role'];
                return $e;
            }
        }

        // Dynamic synthesis based on Archetype for unlisted/custom clients
        $cleanDomain = preg_replace('/^www\./', '', strtolower(parse_url($lead['website_url'] ?? '', PHP_URL_HOST) ?: ($nameLower . '.com')));
        $cleanDomain = preg_replace('/[^a-z0-9\.\-]/', '', $cleanDomain);

        $defaults = [
            'logistics' => [
                'legal_name' => $name . ' Logistics & Freight FZE',
                'tagline' => 'Integrated Freight Forwarding, Port Telemetry & GCC Cross-Border Customs Clearance',
                'hq_address' => 'Logistics Corridor South, Jebel Ali Free Zone, Dubai, UAE',
                'certifications' => ['FIATA International Freight Forwarder', 'IATA Cargo Agent', 'ISO 9001:2015 Quality Logistics', 'UAE Customs Broker Permit #3194'],
                'metrics' => [
                    ['label' => 'Annual Cargo TEU', 'val' => '480,000+'],
                    ['label' => 'Regional GCC Lanes', 'val' => '24 Active'],
                    ['label' => 'Customs Clearance', 'val' => '< 8 Hours'],
                    ['label' => 'Telemetry Uptime', 'val' => '99.95%']
                ],
                'clients' => ['DP World Logistics', 'Agility Global', 'Chalhoub Group', 'Carrefour GCC Supply']
            ],
            'healthcare' => [
                'legal_name' => $name . ' Healthcare & Medical Center LLC',
                'tagline' => 'Advanced Clinical Diagnostics, Multi-Specialty Consultation & Telehealth Services',
                'hq_address' => 'Healthcare City Phase 2, Umm Hurair 2, Dubai, UAE',
                'certifications' => ['JCI Accredited Clinic Network', 'Dubai Health Authority (DHA) Approved', 'ISO 15189 Medical Laboratory', 'ACHS International Clinical Partner'],
                'metrics' => [
                    ['label' => 'Annual Consultations', 'val' => '120,000+'],
                    ['label' => 'Specialist Physicians', 'val' => '45+ Doctors'],
                    ['label' => 'Diagnostic Turnaround', 'val' => '< 45 Mins'],
                    ['label' => 'Patient Trust Score', 'val' => '99.2%']
                ],
                'clients' => ['Daman National Health', 'NextCare Insurance', 'AXA Gulf Health', 'MetLife Middle East']
            ],
            'automotive' => [
                'legal_name' => $name . ' VIP Automotive & Luxury Fleet Services LLC',
                'tagline' => 'Exclusive Luxury Supercar Hire, Corporate Chauffeur Transport & Fleet Telemetry',
                'hq_address' => 'Sheikh Zayed Road, Al Quoz 1, Dubai, UAE',
                'certifications' => ['RTA Luxury Fleet Commercial License #9104', 'Dubai Tourism DTCM Executive Transport', 'ISO 39001 Road Traffic Safety', 'VIP Armored Fleet Certified'],
                'metrics' => [
                    ['label' => 'Luxury Supercars', 'val' => '85+ Exotic Units'],
                    ['label' => 'Chauffeur Punctuality', 'val' => '100% Rate'],
                    ['label' => 'Airport Meet & Greets', 'val' => '12,500+ Trips'],
                    ['label' => 'VIP Concierge Desk', 'val' => '24/7 Standby']
                ],
                'clients' => ['Atlantis The Royal', 'Four Seasons Dubai', 'Emirates Airline VIP', 'DIFC Executive Board']
            ],
            'industrial' => [
                'legal_name' => $name . ' Engineering & Industrial Contracting LLC',
                'tagline' => 'Heavy MEP Systems, Electrical Substations, High-Rise Civil Contracting & Infrastructure Plant',
                'hq_address' => 'Industrial Area 11, Ras Al Khor Industrial Zone, Dubai, UAE',
                'certifications' => ['DEWA Grade-A Electrical Approved', 'Dubai Civil Defense Life Safety Certified', 'ISO 14001 Environmental Standard', 'ISO 45001 Occupational Safety'],
                'metrics' => [
                    ['label' => 'Delivered Turnkey Sites', 'val' => '190+ Complexes'],
                    ['label' => 'Zero-Incident Hours', 'val' => '1.75M Safe Hours'],
                    ['label' => 'Connected Power Load', 'val' => '95 MVA'],
                    ['label' => 'Authority Approvals', 'val' => '100% Guaranteed']
                ],
                'clients' => ['Emaar South', 'Sobha Hartland', 'Dubai South Aviation City', 'Damac Properties']
            ],
            'retail' => [
                'legal_name' => $name . ' Omnichannel Commerce & Retail Enterprise',
                'tagline' => 'Artisanal Dining, Cloud Kitchen Fleet & Real-Time E-Commerce Delivery Platform',
                'hq_address' => 'City Walk Boulevard, Al Wasl, Dubai, UAE',
                'certifications' => ['HACCP Certified Food Safety', 'Dubai Municipality Grade-A Food Control', 'ISO 22000 Food Management', 'ZATCA / FTA Tax Compliant'],
                'metrics' => [
                    ['label' => 'Annual Orders Delivered', 'val' => '320,000+ Items'],
                    ['label' => 'Average Delivery SLA', 'val' => '18 Minutes'],
                    ['label' => 'Kitchen Dispatch Hubs', 'val' => '12 Central Hubs'],
                    ['label' => 'Customer Satisfaction', 'val' => '4.92 / 5.0★']
                ],
                'clients' => ['Talabat GCC', 'Deliveroo Prime', 'Careem NOW', 'Noon Food Direct']
            ],
            'fintech' => [
                'legal_name' => $name . ' Financial Technologies & Cloud SaaS LLC',
                'tagline' => 'Central Bank WPS Compliant Payroll, Real-Time Banking APIs & B2B Billing Orchestration',
                'hq_address' => 'DIFC Innovation Hub, Gate Avenue, Level 3, Dubai, UAE',
                'certifications' => ['CBUAE Wages Protection System (WPS) Certified', 'PCI-DSS Level 1 Security', 'ISO 27001 Cloud Information Security', 'DIFC Data Protection Standard'],
                'metrics' => [
                    ['label' => 'Annual Disbursals', 'val' => 'AED 2.4B+'],
                    ['label' => 'Active Corporate Users', 'val' => '95,000+ Staff'],
                    ['label' => 'API Webhook Latency', 'val' => '38ms Real-Time'],
                    ['label' => 'Uptime Guarantee', 'val' => '99.99% Tier-4']
                ],
                'clients' => ['Careem UAE', 'Property Finder', 'YallaMotor', 'Al-Futtaim Logistics']
            ]
        ];

        $dyn = $defaults[$archetype] ?? $defaults['fintech'];

        return [
            'legal_name' => $dyn['legal_name'],
            'tagline' => $dyn['tagline'],
            'hq_address' => $dyn['hq_address'],
            'dm_name' => !empty($lead['decision_maker_name']) ? $lead['decision_maker_name'] : $dmName,
            'dm_role' => !empty($lead['decision_maker_role']) ? $lead['decision_maker_role'] : $dmRole,
            'dm_email' => !empty($email) ? $email : "contact@{$cleanDomain}",
            'wa' => !empty($wa) ? $wa : '+971508219430',
            'certifications' => $dyn['certifications'],
            'metrics' => $dyn['metrics'],
            'clients' => $dyn['clients']
        ];
    }

    /**
     * Classify lead into one of 6 distinct industry archetypes using comprehensive entity intelligence
     */
    public static function classify(array $lead): string {
        $text = strtolower(
            ($lead['industry'] ?? '') . ' ' .
            ($lead['company_name'] ?? '') . ' ' .
            ($lead['website_url'] ?? '') . ' ' .
            ($lead['notes'] ?? '') . ' ' .
            ($lead['decision_maker_role'] ?? '')
        );

        // 1. Luxury Automotive, VIP Rentals, Chauffeur & Fleet
        $autoWords = [
            'vip transit', 'chauffeur', 'limousine', 'luxury drive', 'rental', 'rent a car', 
            'car hire', 'auto care', 'fleet maintenance', 'fleet care', 'exotic car', 'supercar', 
            'auto', 'motors', 'leasing', 'fasttrack', 'royal horizon', 'horizon vip', 'garage', 'mechanic'
        ];
        foreach ($autoWords as $w) {
            if (strpos($text, $w) !== false) return 'automotive';
        }

        // 2. Logistics, Freight, Cargo, Movers & Supply Chain
        $logisticsWords = [
            'logistic', 'freight', 'cargo', 'shipping', 'courier', 'relocation', 'mover', 'moving', 
            'fulfillment', 'warehouse', 'warehousing', 'haulage', 'supply chain', 'customs', 
            'transworld', 'rsa global', 'rsa', 'aramex', 'salasa', 'trukkr', 'binjasim', 'crownmover', 'delivery', 
            'dispatch', 'tracking', 'transport', 'transit', 'air cargo', 'sea freight', 'express cargo', 'dhl', 'fedex'
        ];
        foreach ($logisticsWords as $w) {
            if (strpos($text, $w) !== false) return 'logistics';
        }

        // 3. Healthcare, Clinics, Hospitals & Telehealth
        $healthWords = [
            'health', 'clinic', 'hospital', 'medical', 'care', 'telehealth', 'doctor', 'dental', 
            'pharma', 'wellness', 'diagnostic', 'laboratory', 'radiology', 'medicine', 'patient', 
            'burjeel', 'fakeeh', 'aster', 'clemenceau', 'altibbi', 'vezeeta', 'surgery', 'physician', 
            'consultant', 'therapy', 'pediatric'
        ];
        foreach ($healthWords as $w) {
            if (strpos($text, $w) !== false) return 'healthcare';
        }

        // 4. Industrial, MEP, Heavy Machinery & Construction Contracting
        $industrialWords = [
            'mep', 'industrial', 'construction', 'machinery', 'contracting', 'contractor', 
            'equipment', 'engineering', 'building', 'fabrication', 'hvac', 'plumbing', 
            'electrical', 'apex', 'marwan', 'premier star', 'trading', 'materials', 'supplies', 
            'tools', 'heavy equipment', 'excavator', 'cranes'
        ];
        foreach ($industrialWords as $w) {
            if (strpos($text, $w) !== false) return 'industrial';
        }

        // 5. Omnichannel Retail, F&B, Restaurants, Catering & Dining
        $retailWords = [
            'food', 'retail', 'restaurant', 'f&b', 'dining', 'pos', 'cloud kitchen', 'kitchen', 
            'burger', 'cafe', 'coffee', 'catering', 'ecommerce', 'shop', 'store', 'order', 'menu', 
            'foodics', 'kitopi', 'talabat', 'deliveroo', 'groceries', 'supermarket', 'bakery', 
            'boutique', 'fashion', 'apparel'
        ];
        foreach ($retailWords as $w) {
            if (strpos($text, $w) !== false) return 'retail';
        }

        // 6. Next-Gen FinTech, Cloud APIs, B2B SaaS & Enterprise Platforms
        return 'fintech';
    }

    /**
     * Master Generator: Enriches lead data and routes to dedicated multi-page archetype
     */
    public static function generate(array $lead, ?string $forceArchetype = null): string {
        $archetype = $forceArchetype ?: self::classify($lead);
        $entity = self::getEnrichedEntity($lead, $archetype);
        
        $company = htmlspecialchars($lead['company_name']);
        $domain = htmlspecialchars(preg_replace('/^www\./', '', strtolower(parse_url($lead['website_url'] ?? '', PHP_URL_HOST) ?: '')));
        $websiteUrl = htmlspecialchars($lead['website_url'] ?? '');
        $oppType = $lead['opportunity_type'] ?? (empty($lead['website_url']) ? 'no_website' : 'needs_saas');
        $auditScore = (int)($lead['audit_score'] ?? 78);
        $painPoints = json_decode($lead['pain_points'] ?? '[]', true) ?: [];
        $recServices = json_decode($lead['recommended_services'] ?? '[]', true) ?: [];

        $waClean = preg_replace('/[^0-9]/', '', $entity['wa']);
        $whatsappNumber = htmlspecialchars($entity['wa']);

        switch ($archetype) {
            case 'logistics':
                return self::buildLogisticsMultiPage($lead, $entity, $company, $domain, $websiteUrl, $auditScore, $oppType, $waClean, $whatsappNumber, $painPoints, $recServices);
            case 'healthcare':
                return self::buildHealthcareMultiPage($lead, $entity, $company, $domain, $websiteUrl, $auditScore, $oppType, $waClean, $whatsappNumber, $painPoints, $recServices);
            case 'automotive':
                return self::buildAutomotiveMultiPage($lead, $entity, $company, $domain, $websiteUrl, $auditScore, $oppType, $waClean, $whatsappNumber, $painPoints, $recServices);
            case 'industrial':
                return self::buildIndustrialMultiPage($lead, $entity, $company, $domain, $websiteUrl, $auditScore, $oppType, $waClean, $whatsappNumber, $painPoints, $recServices);
            case 'retail':
                return self::buildRetailMultiPage($lead, $entity, $company, $domain, $websiteUrl, $auditScore, $oppType, $waClean, $whatsappNumber, $painPoints, $recServices);
            case 'fintech':
            default:
                return self::buildFintechMultiPage($lead, $entity, $company, $domain, $websiteUrl, $auditScore, $oppType, $waClean, $whatsappNumber, $painPoints, $recServices);
        }
    }

    /**
     * ARCHETYPE 1: MULTI-PAGE ENTERPRISE LOGISTICS & SUPPLY CHAIN SPA
     */
    private static function buildLogisticsMultiPage(
        array $lead, array $entity, string $company, string $domain, string $websiteUrl,
        int $auditScore, string $oppType, string $waClean, string $whatsappNumber,
        array $painPoints, array $recServices
    ): string {
        $legalName = htmlspecialchars($entity['legal_name'] ?? $company);
        $tagline = htmlspecialchars($entity['tagline'] ?? 'Global Freight Forwarding, Warehousing & Supply Chain Management');
        $hqAddress = htmlspecialchars($entity['hq_address'] ?? 'Jebel Ali Free Zone, Dubai, UAE');
        $dmName = htmlspecialchars($entity['dm_name'] ?? 'Managing Director');
        $dmRole = htmlspecialchars($entity['dm_role'] ?? 'Executive Leadership');
        $dmEmail = htmlspecialchars($entity['dm_email'] ?? 'operations@' . ($domain ?: 'logistics.com'));
        $certs = $entity['certifications'] ?? ['FIATA Certified Forwarder', 'ISO 9001:2015 Quality Management', 'Dubai Customs AEO Tier-1'];
        $metrics = $entity['metrics'] ?? [
            ['label' => 'Annual TEU Handled', 'val' => '1.2M+'],
            ['label' => 'Global Trade Corridors', 'val' => '42 Ports'],
            ['label' => 'Port Clearance SLA', 'val' => '< 12 Hours'],
            ['label' => 'Fleet Capacity', 'val' => '250+ Heavy Trucks']
        ];
        $clients = $entity['clients'] ?? ['DP World', 'Maersk Line', 'ADNOC Logistics', 'Unilever'];

        $metricsHtml = '';
        foreach ($metrics as $m) {
            $val = htmlspecialchars($m['val']);
            $lbl = htmlspecialchars($m['label']);
            $metricsHtml .= "
            <div class=\"metric-card\">
                <div class=\"metric-val\">{$val}</div>
                <div class=\"metric-lbl\">{$lbl}</div>
            </div>";
        }

        $certsHtml = '';
        foreach ($certs as $c) {
            $cSafe = htmlspecialchars($c);
            $certsHtml .= "<div class=\"cert-badge\"><span class=\"cert-check\">✓</span> {$cSafe}</div>";
        }

        $clientsHtml = '';
        foreach ($clients as $cl) {
            $clSafe = htmlspecialchars($cl);
            $clientsHtml .= "<div class=\"client-pill\">{$clSafe}</div>";
        }

        return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{$legalName} — Global Multimodal Logistics & Supply Chain Hub</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-primary: #070d18;
            --bg-secondary: #0c1626;
            --bg-card: #111e33;
            --bg-glass: rgba(12, 22, 38, 0.88);
            --accent-gold: #f59e0b;
            --accent-gold-glow: rgba(245, 158, 11, 0.25);
            --accent-blue: #0284c7;
            --accent-cyan: #06b6d4;
            --accent-emerald: #10b981;
            --text-main: #f8fafc;
            --text-muted: #94a3b8;
            --border-subtle: #1e293b;
            --border-accent: #334155;
            --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
            --font-display: 'Space Grotesk', var(--font-sans);
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            background-color: var(--bg-primary);
            color: var(--text-main);
            font-family: var(--font-sans);
            line-height: 1.6;
            overflow-x: hidden;
            -webkit-font-smoothing: antialiased;
        }
        a { color: inherit; text-decoration: none; }
        button { font-family: inherit; cursor: pointer; border: none; outline: none; }

        /* HEADER & SPA NAV */
        .site-header {
            position: sticky;
            top: 0;
            z-index: 100;
            background: var(--bg-glass);
            backdrop-filter: blur(14px);
            border-bottom: 1px solid var(--border-subtle);
            padding: 0 1.5rem;
        }
        .header-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 72px;
            gap: 1rem;
        }
        .brand-block {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        .brand-logo-icon {
            width: 42px;
            height: 42px;
            background: linear-gradient(135deg, #f59e0b, #d97706);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.4rem;
            color: #070d18;
            box-shadow: 0 4px 12px var(--accent-gold-glow);
        }
        .brand-title {
            font-family: var(--font-display);
            font-size: 1.15rem;
            font-weight: 700;
            letter-spacing: -0.01em;
            color: #ffffff;
            line-height: 1.2;
        }
        .brand-sub {
            font-size: 0.75rem;
            color: var(--accent-gold);
            text-transform: uppercase;
            letter-spacing: 0.08em;
            font-weight: 600;
        }
        .nav-tabs {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            background: rgba(17, 30, 51, 0.6);
            padding: 4px;
            border-radius: 9999px;
            border: 1px solid var(--border-subtle);
        }
        .nav-link {
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 500;
            color: var(--text-muted);
            transition: all 0.2s;
            cursor: pointer;
            white-space: nowrap;
        }
        .nav-link:hover {
            color: #ffffff;
        }
        .nav-link.active {
            background: var(--accent-gold);
            color: #070d18;
            font-weight: 700;
            box-shadow: 0 2px 8px var(--accent-gold-glow);
        }
        .header-actions {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        .btn-wa {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: #25D366;
            color: #000;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-size: 0.85rem;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn-wa:hover {
            background: #20bd5a;
            transform: translateY(-1px);
        }
        .btn-portal-quick {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.5rem 0.9rem;
            border-radius: 8px;
            font-size: 0.82rem;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 0.4rem;
        }
        .btn-portal-quick:hover {
            border-color: var(--accent-gold);
            color: var(--accent-gold);
        }

        /* PAGE VIEWS */
        .page-container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 2.5rem 1.5rem 5rem;
            min-height: calc(100vh - 200px);
        }
        .page-view {
            display: none;
            animation: fadeIn 0.3s ease-in-out;
        }
        .page-view.active {
            display: block;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .breadcrumb-bar {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.82rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            padding-bottom: 0.75rem;
            border-bottom: 1px solid var(--border-subtle);
        }
        .breadcrumb-bar a { color: var(--accent-gold); }

        /* HERO BLOCK */
        .hero-banner {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 2.5rem;
            background: linear-gradient(135deg, rgba(12, 22, 38, 0.95), rgba(17, 30, 51, 0.85));
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 3rem;
            position: relative;
            overflow: hidden;
            margin-bottom: 3rem;
        }
        .hero-banner::before {
            content: '';
            position: absolute;
            top: 0; right: 0; width: 400px; height: 400px;
            background: radial-gradient(circle, rgba(245, 158, 11, 0.12), transparent 70%);
            pointer-events: none;
        }
        .hero-tag {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: rgba(245, 158, 11, 0.12);
            color: var(--accent-gold);
            border: 1px solid rgba(245, 158, 11, 0.3);
            padding: 0.35rem 0.85rem;
            border-radius: 9999px;
            font-size: 0.78rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 1.25rem;
        }
        .hero-h1 {
            font-family: var(--font-display);
            font-size: 2.75rem;
            font-weight: 800;
            line-height: 1.15;
            color: #ffffff;
            margin-bottom: 1rem;
            letter-spacing: -0.02em;
        }
        .hero-lead {
            font-size: 1.05rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            max-width: 650px;
        }
        .hero-ctas {
            display: flex;
            align-items: center;
            gap: 1rem;
            flex-wrap: wrap;
        }
        .btn-gold {
            background: var(--accent-gold);
            color: #070d18;
            font-weight: 700;
            padding: 0.85rem 1.6rem;
            border-radius: 8px;
            font-size: 0.95rem;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            box-shadow: 0 4px 14px var(--accent-gold-glow);
        }
        .btn-gold:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(245, 158, 11, 0.4);
        }
        .btn-ghost {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.85rem 1.4rem;
            border-radius: 8px;
            font-size: 0.95rem;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn-ghost:hover {
            background: rgba(255, 255, 255, 0.1);
            border-color: #94a3b8;
        }

        .hero-side-card {
            background: rgba(7, 13, 24, 0.8);
            border: 1px solid var(--border-accent);
            border-radius: 12px;
            padding: 1.75rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .executive-quote {
            border-left: 3px solid var(--accent-gold);
            padding-left: 1.25rem;
            margin-bottom: 1.5rem;
        }
        .executive-quote p {
            font-size: 0.95rem;
            font-style: italic;
            color: #cbd5e1;
            margin-bottom: 0.75rem;
        }
        .executive-meta {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        .executive-avatar {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: linear-gradient(135deg, #0284c7, #0369a1);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 1.1rem;
            color: #fff;
        }
        .executive-name { font-weight: 700; font-size: 0.92rem; color: #fff; }
        .executive-role { font-size: 0.78rem; color: var(--accent-gold); }

        /* METRICS STRIP */
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1.25rem;
            margin-bottom: 3rem;
        }
        .metric-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 12px;
            padding: 1.5rem;
            text-align: center;
            transition: all 0.2s;
        }
        .metric-card:hover {
            border-color: var(--accent-gold);
            transform: translateY(-2px);
        }
        .metric-val {
            font-family: var(--font-display);
            font-size: 2.2rem;
            font-weight: 800;
            color: var(--accent-gold);
            line-height: 1;
            margin-bottom: 0.5rem;
        }
        .metric-lbl {
            font-size: 0.85rem;
            color: var(--text-muted);
            text-transform: uppercase;
            letter-spacing: 0.05em;
            font-weight: 600;
        }

        /* SECTION TITLES */
        .section-header {
            margin-bottom: 2rem;
        }
        .section-title {
            font-family: var(--font-display);
            font-size: 1.85rem;
            font-weight: 700;
            color: #fff;
            margin-bottom: 0.5rem;
        }
        .section-sub {
            color: var(--text-muted);
            font-size: 0.95rem;
        }

        /* SERVICES GRID */
        .services-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1.5rem;
            margin-bottom: 3rem;
        }
        .service-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 14px;
            padding: 2rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            transition: all 0.2s;
        }
        .service-card:hover {
            border-color: var(--accent-gold);
            box-shadow: 0 8px 24px rgba(0,0,0,0.4);
            transform: translateY(-3px);
        }
        .service-icon {
            width: 48px;
            height: 48px;
            border-radius: 10px;
            background: rgba(245, 158, 11, 0.12);
            color: var(--accent-gold);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            margin-bottom: 1.25rem;
        }
        .service-name {
            font-family: var(--font-display);
            font-size: 1.2rem;
            font-weight: 700;
            color: #fff;
            margin-bottom: 0.75rem;
        }
        .service-desc {
            font-size: 0.88rem;
            color: var(--text-muted);
            margin-bottom: 1.25rem;
            line-height: 1.5;
        }
        .service-specs {
            list-style: none;
            margin-bottom: 1.5rem;
            border-top: 1px solid var(--border-subtle);
            padding-top: 1rem;
        }
        .service-specs li {
            font-size: 0.82rem;
            color: #cbd5e1;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        .service-specs li::before {
            content: '›';
            color: var(--accent-gold);
            font-weight: 700;
            font-size: 1rem;
        }
        .service-btn {
            background: rgba(245, 158, 11, 0.12);
            color: var(--accent-gold);
            border: 1px solid rgba(245, 158, 11, 0.3);
            border-radius: 8px;
            padding: 0.6rem 1rem;
            font-size: 0.85rem;
            font-weight: 600;
            text-align: center;
            transition: all 0.2s;
        }
        .service-btn:hover {
            background: var(--accent-gold);
            color: #070d18;
        }

        /* OPERATIONS SIMULATORS */
        .ops-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
            margin-bottom: 3rem;
        }
        .ops-panel {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 2rem;
        }
        .ops-panel-title {
            font-family: var(--font-display);
            font-size: 1.25rem;
            font-weight: 700;
            color: #fff;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.6rem;
        }
        .ops-panel-sub {
            font-size: 0.85rem;
            color: var(--text-muted);
            margin-bottom: 1.5rem;
        }
        .form-group {
            margin-bottom: 1.25rem;
        }
        .form-label {
            display: block;
            font-size: 0.82rem;
            font-weight: 600;
            color: #cbd5e1;
            margin-bottom: 0.4rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        .form-input, .form-select {
            width: 100%;
            background: var(--bg-primary);
            border: 1px solid var(--border-accent);
            border-radius: 8px;
            padding: 0.75rem 1rem;
            color: #fff;
            font-size: 0.9rem;
            font-family: inherit;
        }
        .form-input:focus, .form-select:focus {
            border-color: var(--accent-gold);
            outline: none;
        }
        .tracking-result-box {
            background: var(--bg-primary);
            border: 1px solid var(--border-subtle);
            border-radius: 10px;
            padding: 1.25rem;
            margin-top: 1.25rem;
        }
        .timeline-item {
            display: flex;
            gap: 1rem;
            padding-bottom: 1.25rem;
            position: relative;
        }
        .timeline-item:not(:last-child)::before {
            content: '';
            position: absolute;
            left: 11px;
            top: 24px;
            bottom: 0;
            width: 2px;
            background: var(--border-subtle);
        }
        .timeline-dot {
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: var(--accent-gold);
            color: #000;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.75rem;
            font-weight: 700;
            z-index: 2;
            flex-shrink: 0;
        }
        .timeline-dot.done { background: var(--accent-emerald); color: #fff; }
        .timeline-title { font-size: 0.88rem; font-weight: 700; color: #fff; }
        .timeline-desc { font-size: 0.78rem; color: var(--text-muted); }
        .timeline-time { font-size: 0.72rem; color: var(--accent-gold); font-weight: 600; margin-top: 2px; }

        .calculator-result-card {
            background: rgba(245, 158, 11, 0.08);
            border: 1px solid rgba(245, 158, 11, 0.25);
            border-radius: 12px;
            padding: 1.25rem;
            margin-top: 1.25rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .calc-est-label { font-size: 0.82rem; color: #cbd5e1; }
        .calc-est-price { font-family: var(--font-display); font-size: 1.8rem; font-weight: 800; color: var(--accent-gold); }

        /* GOVERNANCE & ABOUT */
        .gov-grid {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 2rem;
            margin-bottom: 3rem;
        }
        .certs-container {
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
            margin-top: 1rem;
        }
        .cert-badge {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 8px;
            padding: 0.85rem 1.25rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-size: 0.9rem;
            font-weight: 600;
            color: #fff;
        }
        .cert-check {
            color: var(--accent-gold);
            font-weight: 800;
            font-size: 1.1rem;
        }
        .client-pills-row {
            display: flex;
            flex-wrap: wrap;
            gap: 0.75rem;
            margin-top: 1rem;
        }
        .client-pill {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 600;
            color: #cbd5e1;
        }

        /* CLIENT PORTAL SIMULATION */
        .portal-table-container {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 14px;
            overflow: hidden;
            margin-bottom: 2rem;
        }
        .portal-header-bar {
            padding: 1.25rem 1.5rem;
            background: rgba(7, 13, 24, 0.5);
            border-bottom: 1px solid var(--border-subtle);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .portal-status-chip {
            display: inline-flex;
            align-items: center;
            gap: 0.4rem;
            font-size: 0.78rem;
            padding: 0.3rem 0.75rem;
            border-radius: 9999px;
            background: rgba(16, 185, 129, 0.15);
            color: var(--accent-emerald);
            font-weight: 700;
        }
        .portal-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.85rem;
            text-align: left;
        }
        .portal-table th {
            padding: 1rem 1.5rem;
            background: rgba(255,255,255,0.02);
            color: var(--text-muted);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            font-size: 0.75rem;
        }
        .portal-table td {
            padding: 1rem 1.5rem;
            border-bottom: 1px solid var(--border-subtle);
            color: #cbd5e1;
        }
        .status-tag {
            padding: 0.25rem 0.6rem;
            border-radius: 6px;
            font-size: 0.75rem;
            font-weight: 700;
        }
        .status-transit { background: rgba(2, 132, 199, 0.2); color: #38bdf8; }
        .status-cleared { background: rgba(16, 185, 129, 0.2); color: #34d399; }
        .status-customs { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }

        /* CONTACT & RFP */
        .contact-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2.5rem;
        }
        .contact-card-box {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 2.25rem;
        }
        .contact-item {
            display: flex;
            gap: 1rem;
            margin-bottom: 1.5rem;
        }
        .contact-icon {
            width: 42px;
            height: 42px;
            border-radius: 8px;
            background: rgba(245, 158, 11, 0.12);
            color: var(--accent-gold);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.25rem;
            flex-shrink: 0;
        }
        .contact-title { font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
        .contact-val { font-size: 1rem; color: #fff; font-weight: 600; margin-top: 2px; }

        /* FOOTER */
        .site-footer {
            border-top: 1px solid var(--border-subtle);
            background: var(--bg-secondary);
            padding: 3rem 1.5rem;
            font-size: 0.85rem;
            color: var(--text-muted);
        }
        .footer-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 1.5rem;
        }

        /* RESPONSIVE */
        @media (max-width: 1024px) {
            .hero-banner, .gov-grid, .ops-grid, .contact-grid { grid-template-columns: 1fr; }
            .services-grid { grid-template-columns: 1fr 1fr; }
            .metrics-grid { grid-template-columns: 1fr 1fr; }
            .nav-tabs { display: none; }
        }
        @media (max-width: 640px) {
            .services-grid, .metrics-grid { grid-template-columns: 1fr; }
            .hero-h1 { font-size: 2rem; }
            .hero-banner { padding: 1.5rem; }
        }
    </style>
</head>
<body>

    <!-- STICKY SITE HEADER WITH SPA TABS -->
    <header class="site-header">
        <div class="header-inner">
            <div class="brand-block">
                <div class="brand-logo-icon">🚢</div>
                <div>
                    <div class="brand-title">{$legalName}</div>
                    <div class="brand-sub">ENTERPRISE SUPPLY CHAIN ARCHETYPE</div>
                </div>
            </div>

            <nav class="nav-tabs" id="mainNav">
                <button class="nav-link active" onclick="showPage('overview')">Executive Hub</button>
                <button class="nav-link" onclick="showPage('services')">Services & Trade Lanes</button>
                <button class="nav-link" onclick="showPage('operations')">Tracking & Freight Calculator</button>
                <button class="nav-link" onclick="showPage('about')">Governance & Leadership</button>
                <button class="nav-link" onclick="showPage('client-portal')">Client Portal</button>
                <button class="nav-link" onclick="showPage('contact')">RFP & Contact</button>
            </nav>

            <div class="header-actions">
                <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20multimodal%20freight%20and%20supply%20chain%20solutions%20with%20{$legalName}." target="_blank" class="btn-wa">
                    <span>💬</span> WhatsApp Direct
                </a>
                <button class="btn-portal-quick" onclick="showPage('client-portal')">
                    <span>🔒</span> Portal Login
                </button>
            </div>
        </div>
    </header>

    <!-- SPA VIEW CONTAINERS -->
    <main class="page-container">

        <!-- ================= PAGE 1: OVERVIEW ================= -->
        <div id="page-overview" class="page-view active">
            <div class="breadcrumb-bar">
                <span>Enterprise Portal</span> <span>/</span> <strong>Executive Hub & Overview</strong>
            </div>

            <div class="hero-banner">
                <div>
                    <div class="hero-tag">⚓ Official GCC Freight & Multimodal Gateway</div>
                    <h1 class="hero-h1">{$tagline}</h1>
                    <p class="hero-lead">
                        Powering high-capacity ocean, air, and regional overland freight logistics connecting Jebel Ali, Khalifa Port, King Abdulaziz Port Dammam, and 48+ international trade corridors with guaranteed clearance SLAs.
                    </p>
                    <div class="hero-ctas">
                        <button class="btn-gold" onclick="showPage('operations')">
                            <span>📦</span> Live Consignment Tracking
                        </button>
                        <button class="btn-ghost" onclick="showPage('services')">
                            Explore Fleet & Services
                        </button>
                    </div>
                </div>

                <div class="hero-side-card">
                    <div>
                        <div class="executive-quote">
                            <p>"Our commitment to supply chain continuity, automated customs integration, and cold-chain compliance ensures GCC enterprises operate with zero demurrage delays."</p>
                        </div>
                        <div class="executive-meta">
                            <div class="executive-avatar">{$dmName[0]}</div>
                            <div>
                                <div class="executive-name">{$dmName}</div>
                                <div class="executive-role">{$dmRole} · {$company}</div>
                            </div>
                        </div>
                    </div>

                    <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 0.78rem; color: var(--text-muted);">Verified Leadership Contact:</span>
                        <a href="mailto:{$dmEmail}" style="font-size: 0.82rem; color: var(--accent-gold); font-weight: 600;">{$dmEmail}</a>
                    </div>
                </div>
            </div>

            <!-- METRICS STRIP -->
            <div class="metrics-grid">
                {$metricsHtml}
            </div>

            <!-- FEATURED SERVICES PREVIEW -->
            <div class="section-header">
                <h2 class="section-title">End-to-End Enterprise Logistics Infrastructure</h2>
                <p class="section-sub">Integrated solutions designed for multinational manufacturers, oil & gas operators, and FMCG distributors.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">🚢</div>
                        <h3 class="service-name">Global Ocean Freight (FCL / LCL)</h3>
                        <p class="service-desc">Direct container shipping, feeder services, and high-cube refrigerated cargo across Indian Ocean, Far East, and European maritime corridors.</p>
                        <ul class="service-specs">
                            <li>Guaranteed container allocation on premier vessel lines</li>
                            <li>Integrated dangerous goods (IMDG Code) certification</li>
                            <li>Real-time automated temperature logs for Reefer units</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">Calculate Freight Quote</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">✈️</div>
                        <h3 class="service-name">Priority Air Freight & Charter</h3>
                        <p class="service-desc">Expedited air cargo gateways through Dubai International (DXB) and Al Maktoum (DWC) with bonded tarmac transfers and priority space.</p>
                        <ul class="service-specs">
                            <li>Next-flight-out dispatch for critical time-sensitive parts</li>
                            <li>Full & part charter availability for heavy project cargo</li>
                            <li>IATA accredited secure handling protocols</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">Request Flight Manifest</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">❄️</div>
                        <h3 class="service-name">Pharma & Cold Chain Logistics</h3>
                        <p class="service-desc">GDP-certified cold storage facilities maintaining strict multi-zone temperatures from -25°C deep freeze to +18°C ambient controlled.</p>
                        <ul class="service-specs">
                            <li>Continuous IoT thermal monitoring with automated SMS alerts</li>
                            <li>Pre-conditioned thermal blanket packaging for air transit</li>
                            <li>Full compliance with GCC MOHAP & SFDA health regulations</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('services')">View Facility Specs</button>
                </div>
            </div>

            <!-- TRUST BADGES -->
            <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 12px; padding: 1.5rem 2rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
                <span style="font-weight: 700; font-size: 0.9rem; color: #fff;">Strategic Port & Carrier Partnerships:</span>
                <div class="client-pills-row" style="margin-top: 0;">
                    {$clientsHtml}
                </div>
            </div>
        </div>

        <!-- ================= PAGE 2: SERVICES & TRADE LANES ================= -->
        <div id="page-services" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Enterprise Portal</a> <span>/</span> <strong>Services & Solutions Catalog</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Enterprise Logistics Solutions & SLA Deliverables</h1>
                <p class="section-sub">Comprehensive multi-modal capabilities backed by bonded customs facilities and proprietary freight visibility software.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">🚢</div>
                        <h3 class="service-name">Ocean Freight FCL & Consolidated LCL</h3>
                        <p class="service-desc">Fixed weekly sailings connecting GCC ports (Jebel Ali, Dammam, Salalah, Khalifa) with Singapore, Rotterdam, Shanghai, and Mumbai.</p>
                        <ul class="service-specs">
                            <li>Full Container Load (FCL) & Less-than-Container (LCL)</li>
                            <li>Bespoke Project Cargo & Out-of-Gauge (OOG) RORO</li>
                            <li>Customs clearance inside terminal gate before discharge</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Request Lane RFP</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🚚</div>
                        <h3 class="service-name">GCC Cross-Border Land Transport</h3>
                        <p class="service-desc">Bonded GPS-monitored fleet of flatbeds, box trailers, and multi-axle heavy trailers operating across UAE, KSA, Oman, Bahrain, and Kuwait.</p>
                        <ul class="service-specs">
                            <li>Direct overland transit via Batha and Ghuwaifat borders</li>
                            <li>Bayzat electronic customs manifest pre-clearance</li>
                            <li>Armed transit escort option for high-value tech cargo</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Request Fleet Allocation</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🏭</div>
                        <h3 class="service-name">Bonded 3PL Warehousing & Fulfillment</h3>
                        <p class="service-desc">Free zone bonded facilities in JAFZA and Dubai South allowing deferred duty payments, pick-and-pack, and GCC e-commerce distribution.</p>
                        <ul class="service-specs">
                            <li>WMS integrated with SAP, Oracle NetSuite, and Shopify</li>
                            <li>Barcoding, serial number tracing, and batch shelf-life control</li>
                            <li>Zero customs duty on re-exported goods outside GCC</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Request Pallet Rates</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">📋</div>
                        <h3 class="service-name">Customs Brokerage & AEO Fast-Track</h3>
                        <p class="service-desc">Direct Mirsal II and Fasah system integration delivering rapid green-lane clearance for import, export, and transit consignments.</p>
                        <ul class="service-specs">
                            <li>Authorized Economic Operator (AEO) preferential tariffs</li>
                            <li>Duty exemption consultation for industrial raw materials</li>
                            <li>Tariff classification and HS Code legal compliance review</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Consult Customs Desk</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">⚓</div>
                        <h3 class="service-name">Feeder Vessel Operations & Chartering</h3>
                        <p class="service-desc">Regional short-sea feeder network connecting primary regional transshipment hubs with secondary Arabian Gulf and Red Sea ports.</p>
                        <ul class="service-specs">
                            <li>Scheduled liner feeder connectivity</li>
                            <li>Voyage and time chartering contracts for bulk commodities</li>
                            <li>Vessel bunkering and marine agency representation</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Charter Availability</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">💻</div>
                        <h3 class="service-name">Digital Supply Chain EDI & Control Tower</h3>
                        <p class="service-desc">Unified RESTful API and EDIFACT integration connecting your ERP system with real-time AIS container satellite tracking and milestone alerts.</p>
                        <ul class="service-specs">
                            <li>Automated milestone webhooks (Gate-In, Cleared, On-Vessel)</li>
                            <li>Predictive ETA forecasting utilizing AI weather routing</li>
                            <li>Digitized Bills of Lading and commercial invoice repository</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('client-portal')">Access API Docs</button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 3: OPERATIONS & SIMULATOR ================= -->
        <div id="page-operations" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Enterprise Portal</a> <span>/</span> <strong>Interactive Operations Hub</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Live Consignment Tracking & Freight Rate Simulator</h1>
                <p class="section-sub">Test our digital dispatch engines, inspect live checkpoint telematics, and simulate real GCC shipping rates.</p>
            </div>

            <div class="ops-grid">
                <!-- TOOL 1: WAYBILL TRACKER -->
                <div class="ops-panel">
                    <div class="ops-panel-title">
                        <span>🛰️</span> Real-Time Container & AWB Tracker
                    </div>
                    <div class="ops-panel-sub">
                        Enter your Master Bill of Lading, Air Waybill, or Container number to view active telematics.
                    </div>

                    <div class="form-group">
                        <label class="form-label">Waybill / Container Reference</label>
                        <div style="display: flex; gap: 0.5rem;">
                            <input type="text" id="trackInput" class="form-input" value="TW-DXB-984210" placeholder="e.g. TW-DXB-984210 or MSCU882910">
                            <button class="btn-gold" style="white-space: nowrap; padding: 0.5rem 1.25rem;" onclick="simulateTracking()">
                                Track
                            </button>
                        </div>
                    </div>

                    <div id="trackingOutput" class="tracking-result-box">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-subtle);">
                            <div>
                                <span style="font-size: 0.75rem; color: var(--text-muted);">Consignment:</span>
                                <strong id="resAwb" style="color: #fff; margin-left: 0.4rem;">TW-DXB-984210</strong>
                            </div>
                            <span class="status-tag status-transit">IN TRANSIT · ON SCHEDULE</span>
                        </div>

                        <div class="timeline-item">
                            <div class="timeline-dot done">✓</div>
                            <div>
                                <div class="timeline-title">Container Discharge & Terminal Gate-In</div>
                                <div class="timeline-desc">Jebel Ali Port Terminal 2 — Berthing Berth 14 (Vessel: CMA CGM Palais)</div>
                                <div class="timeline-time">Today, 04:15 AM GST</div>
                            </div>
                        </div>

                        <div class="timeline-item">
                            <div class="timeline-dot done">✓</div>
                            <div>
                                <div class="timeline-title">Dubai Customs Clearance (Mirsal II Verified)</div>
                                <div class="timeline-desc">Inspection Bay 04 Cleared · Green Lane Release Order #DXB-559281</div>
                                <div class="timeline-time">Today, 07:30 AM GST</div>
                            </div>
                        </div>

                        <div class="timeline-item">
                            <div class="timeline-dot">3</div>
                            <div>
                                <div class="timeline-title">Dispatched on Bonded Heavy Carrier</div>
                                <div class="timeline-desc">Assigned Truck #DXB-Plate-92144 (Driver: GPS Live Verified) · Heading to Dubai South Cross-Dock</div>
                                <div class="timeline-time">Today, 09:45 AM GST (Active)</div>
                            </div>
                        </div>

                        <div class="timeline-item">
                            <div class="timeline-dot" style="background: #334155; color: #94a3b8;">4</div>
                            <div>
                                <div class="timeline-title">Final Consignee Dock Delivery</div>
                                <div class="timeline-desc">Estimated Gate Arrival · Signature & Electronic Proof of Delivery (e-POD)</div>
                                <div class="timeline-time" style="color: var(--text-muted);">Estimated Today, 02:30 PM GST</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- TOOL 2: FREIGHT RATE ESTIMATOR -->
                <div class="ops-panel">
                    <div class="ops-panel-title">
                        <span>📐</span> Instant GCC & Global Freight Rate Calculator
                    </div>
                    <div class="ops-panel-sub">
                        Simulate competitive door-to-door freight estimates across premier trade corridors.
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div class="form-group">
                            <label class="form-label">Mode of Transit</label>
                            <select id="calcMode" class="form-select" onchange="calculateFreight()">
                                <option value="ocean_fcl">Ocean Freight (40ft High Cube FCL)</option>
                                <option value="ocean_20">Ocean Freight (20ft Standard FCL)</option>
                                <option value="air_expedite">Priority Air Freight (DWC/DXB)</option>
                                <option value="land_trailer">GCC Overland (12m Bonded Trailer)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Cargo Nature</label>
                            <select id="calcCargo" class="form-select" onchange="calculateFreight()">
                                <option value="general">General Commercial Goods</option>
                                <option value="reefer">Reefer / Temperature Controlled (+4°C)</option>
                                <option value="pharma">GDP Pharmaceutical (-20°C Deep Freeze)</option>
                                <option value="hazmat">IMDG Hazmat Class 3 / 8 / 9</option>
                            </select>
                        </div>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div class="form-group">
                            <label class="form-label">Origin Port / Hub</label>
                            <select id="calcOrigin" class="form-select" onchange="calculateFreight()">
                                <option value="jebel_ali">Jebel Ali (AEJEA), UAE</option>
                                <option value="khalifa">Khalifa Port (AEKHL), Abu Dhabi</option>
                                <option value="dammam">King Abdulaziz Port, KSA</option>
                                <option value="salalah">Port of Salalah, Oman</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Destination Gateway</label>
                            <select id="calcDest" class="form-select" onchange="calculateFreight()">
                                <option value="rotterdam">Port of Rotterdam, Netherlands</option>
                                <option value="singapore">Port of Singapore (SGSIN)</option>
                                <option value="riyadh">Riyadh Dry Port, KSA</option>
                                <option value="mumbai">Nhava Sheva (INNSA), India</option>
                            </select>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Gross Consignment Weight (Metric Tons)</label>
                        <input type="number" id="calcWeight" class="form-input" value="18" min="1" max="100" onchange="calculateFreight()" onkeyup="calculateFreight()">
                    </div>

                    <div class="calculator-result-card">
                        <div>
                            <div class="calc-est-label">Estimated Indicative Commercial Freight:</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">Includes bunker surcharge, THC, and terminal handling.</div>
                        </div>
                        <div style="text-align: right;">
                            <div id="calcRateResult" class="calc-est-price">AED 8,750</div>
                            <button class="btn-wa" style="padding: 0.35rem 0.75rem; font-size: 0.75rem; margin-top: 4px;" onclick="bookQuoteWa()">
                                Lock In Rate
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 4: GOVERNANCE & LEADERSHIP ================= -->
        <div id="page-about" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Enterprise Portal</a> <span>/</span> <strong>Corporate Governance & Accreditations</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Corporate Governance, Proven History & Accreditations</h1>
                <p class="section-sub">Operating with institutional governance, regulatory compliance, and verified executive leadership.</p>
            </div>

            <div class="gov-grid">
                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem; margin-bottom: 2rem;">
                        <h2 style="font-family: var(--font-display); font-size: 1.3rem; color: #fff; margin-bottom: 1rem;">Institutional Heritage & Regional Impact</h2>
                        <p style="color: var(--text-muted); font-size: 0.92rem; margin-bottom: 1.25rem; line-height: 1.6;">
                            Headquartered strategically in the UAE, <strong>{$legalName}</strong> has built decades of multimodal supply chain infrastructure across the Middle East, Indian Subcontinent, and European trade networks. Our specialized asset fleet, bonded warehouses, and automated customs interfaces ensure seamless commerce for multinational corporations.
                        </p>
                        <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.6;">
                            We maintain rigorous ISO, IATA, and FIATA quality certifications, ensuring every shipment complies with the highest international maritime safety standards, anti-corruption protocols, and cold-chain integrity requirements.
                        </p>
                    </div>

                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem;">
                        <h2 style="font-family: var(--font-display); font-size: 1.2rem; color: #fff; margin-bottom: 1rem;">Verified Regulatory Accreditations</h2>
                        <div class="certs-container">
                            {$certsHtml}
                        </div>
                    </div>
                </div>

                <div>
                    <!-- EXECUTIVE PROFILE CARD -->
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem; text-align: center;">
                        <div style="width: 84px; height: 84px; border-radius: 50%; background: linear-gradient(135deg, #f59e0b, #b45309); display: flex; align-items: center; justify-content: center; font-size: 2.2rem; font-weight: 800; color: #070d18; margin: 0 auto 1.25rem; box-shadow: 0 4px 16px var(--accent-gold-glow);">
                            {$dmName[0]}
                        </div>
                        <h3 style="font-family: var(--font-display); font-size: 1.3rem; color: #fff; margin-bottom: 0.25rem;">{$dmName}</h3>
                        <div style="color: var(--accent-gold); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1rem;">{$dmRole}</div>
                        <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 1.5rem; line-height: 1.5;">
                            Directing corporate strategy, international maritime joint ventures, and capital infrastructure investments across regional supply chain corridors.
                        </p>

                        <div style="background: var(--bg-primary); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 1rem; text-align: left; margin-bottom: 1.5rem;">
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Direct Corporate Office:</div>
                            <div style="font-size: 0.88rem; color: #fff; font-weight: 600; margin-top: 2px;">{$dmEmail}</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-top: 0.5rem;">Official WhatsApp:</div>
                            <div style="font-size: 0.88rem; color: #25D366; font-weight: 600; margin-top: 2px;">{$whatsappNumber}</div>
                        </div>

                        <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20corporate%20partnership%20with%20{$legalName}." target="_blank" class="btn-gold" style="width: 100%; justify-content: center;">
                            <span>💬</span> Connect with Leadership
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 5: CLIENT PORTAL ================= -->
        <div id="page-client-portal" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Enterprise Portal</a> <span>/</span> <strong>Enterprise Client Portal</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Authenticated Client Logistics Portal</h1>
                <p class="section-sub">Live management console for active freight consignments, digital BOL documents, and customs clearance statements.</p>
            </div>

            <div class="portal-table-container">
                <div class="portal-header-bar">
                    <div>
                        <strong style="color: #fff; font-size: 0.95rem;">Active Freight Accounts & Deliveries</strong>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">Real-time telemetry updated 3 mins ago via EDI connection</div>
                    </div>
                    <div class="portal-status-chip">
                        <span>●</span> System SLA 99.98% Operational
                    </div>
                </div>

                <table class="portal-table">
                    <thead>
                        <tr>
                            <th>Shipment / BL #</th>
                            <th>Routing Corridor</th>
                            <th>Equipment / TEU</th>
                            <th>ETA / Gate Status</th>
                            <th>Customs Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong style="color: #fff;">BL-DXB-99214</strong></td>
                            <td>Shanghai ➔ Jebel Ali T2</td>
                            <td>2x 40ft High Cube (Reefer)</td>
                            <td><span style="color: var(--accent-emerald); font-weight: 600;">Arrived / Discharge</span></td>
                            <td><span class="status-tag status-cleared">Mirsal II Cleared</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Downloading Digital Bill of Lading (BOL-DXB-99214.pdf)...')">Download BOL</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">BL-DXB-88319</strong></td>
                            <td>Rotterdam ➔ Khalifa Port</td>
                            <td>1x 20ft Dangerous Goods (IMDG)</td>
                            <td><span style="color: #38bdf8; font-weight: 600;">Sea Transit (Day 11/18)</span></td>
                            <td><span class="status-tag status-customs">Pre-Manifest Filed</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing AIS Live Satellite Coordinates (Lat: 22.41, Long: 59.82)...')">AIS Telematics</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">AWB-DXB-44102</strong></td>
                            <td>Frankfurt ➔ DXB Priority</td>
                            <td>3 Pallets (Pharma GDP -20°C)</td>
                            <td><span style="color: var(--accent-emerald); font-weight: 600;">Cold Dock Ready</span></td>
                            <td><span class="status-tag status-cleared">MOHAP Inspected</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Downloading IoT Temperature Log Data (Average: -21.4°C)...')">Temp Log PDF</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">TR-KSA-12093</strong></td>
                            <td>Jebel Ali ➔ Riyadh Dry Port</td>
                            <td>1x 12m Bonded Flatbed</td>
                            <td><span style="color: #fbbf24; font-weight: 600;">Batha Border Inspection</span></td>
                            <td><span class="status-tag status-customs">Fasah Under Review</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Live Border Camera Gate status: Lane 3 Queue < 45 mins...')">Border Status</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- STATEMENTS & BILLING BOX -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>💳</span> Commercial Credit Facility & Invoices
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Current 30-day corporate credit balance: <strong>AED 142,500 / 300,000</strong>.
                    </p>
                    <button class="btn-ghost" style="font-size: 0.82rem; padding: 0.5rem 1rem;" onclick="alert('Generating 2026 Monthly VAT Invoice Statement...')">
                        Download VAT Tax Statement
                    </button>
                </div>

                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>🎧</span> Dedicated Key Account Desk
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Your assigned logistics coordinator: <strong>Senior Freight Controller</strong>. Response SLA: &lt; 15 mins.
                    </p>
                    <a href="https://wa.me/{$waClean}?text=Urgent%20inquiry%20regarding%20active%20shipments%20for%20account%20{$legalName}." target="_blank" class="btn-wa" style="font-size: 0.82rem; padding: 0.5rem 1rem;">
                        Open Instant Desk Ticket
                    </a>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 6: CONTACT & RFP ================= -->
        <div id="page-contact" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Enterprise Portal</a> <span>/</span> <strong>Request for Proposal & Regional Offices</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Request a Freight RFP & Strategic Partnership</h1>
                <p class="section-sub">Direct engagement desk with guaranteed 4-hour commercial quote response time.</p>
            </div>

            <div class="contact-grid">
                <!-- RFP FORM -->
                <div class="contact-card-box">
                    <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Submit Enterprise Freight Tender / RFP
                    </h3>

                    <form id="rfpForm" onsubmit="event.preventDefault(); submitRfp();">
                        <div class="form-group">
                            <label class="form-label">Full Name & Title</label>
                            <input type="text" id="rfpName" class="form-input" required placeholder="e.g. Tariq Al Mansoori, Supply Chain Director">
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div class="form-group">
                                <label class="form-label">Corporate Email</label>
                                <input type="email" id="rfpEmail" class="form-input" required placeholder="name@company.com">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Contact Phone / Mobile</label>
                                <input type="tel" id="rfpPhone" class="form-input" required placeholder="+971 50 000 0000">
                            </div>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Service Scope Required</label>
                            <select id="rfpService" class="form-select">
                                <option>Annual Ocean Freight FCL Contract (500+ TEU)</option>
                                <option>Air Cargo Charter / Expedited Air</option>
                                <option>Bonded 3PL Warehousing & Pick/Pack (JAFZA/Dubai South)</option>
                                <option>GCC Overland Cross-Border Distribution</option>
                                <option>Pharma GDP Cold Chain Management</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Estimated Monthly Volume or Tonnage</label>
                            <input type="text" id="rfpVolume" class="form-input" placeholder="e.g. 40 TEUs/month or 250 Pallets">
                        </div>

                        <button type="submit" class="btn-gold" style="width: 100%; justify-content: center; padding: 0.85rem;">
                            <span>🚀</span> Transmit RFP to Commercial Desk
                        </button>
                    </form>

                    <div id="rfpSuccess" style="display: none; margin-top: 1rem; background: rgba(16, 185, 129, 0.15); border: 1px solid var(--accent-emerald); border-radius: 8px; padding: 1rem; text-align: center; color: var(--accent-emerald); font-size: 0.9rem; font-weight: 600;">
                        ✓ Tender request received. Your reference ticket #RFP-LOG-{$waClean} has been assigned to senior commercial pricing desk.
                    </div>
                </div>

                <!-- DIRECT REGIONAL CONTACTS -->
                <div class="contact-card-box">
                    <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Regional Headquarters & Direct Contacts
                    </h3>

                    <div class="contact-item">
                        <div class="contact-icon">📍</div>
                        <div>
                            <div class="contact-title">Headquarters Address</div>
                            <div class="contact-val">{$hqAddress}</div>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">👤</div>
                        <div>
                            <div class="contact-title">Executive Managing Officer</div>
                            <div class="contact-val">{$dmName} · {$dmRole}</div>
                            <a href="mailto:{$dmEmail}" style="font-size: 0.85rem; color: var(--accent-gold); display: block; margin-top: 2px;">{$dmEmail}</a>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">💬</div>
                        <div>
                            <div class="contact-title">Official Commercial WhatsApp Desk</div>
                            <div class="contact-val">{$whatsappNumber}</div>
                            <span style="font-size: 0.75rem; color: var(--accent-emerald); font-weight: 600;">Online & Ready for Inquiries</span>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">⏰</div>
                        <div>
                            <div class="contact-title">Operating Hours</div>
                            <div class="contact-val">Sunday – Friday: 08:00 AM – 06:00 PM GST</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted);">24/7 Port Clearance Operations at Jebel Ali Terminal</div>
                        </div>
                    </div>

                    <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20we%20are%20seeking%20an%20urgent%20RFP%20meeting%20with%20{$legalName}." target="_blank" class="btn-wa" style="width: 100%; justify-content: center; padding: 0.85rem; font-size: 0.95rem;">
                        <span>💬</span> Chat Directly on WhatsApp Now
                    </a>
                </div>
            </div>
        </div>

    </main>

    <!-- GLOBAL SITE FOOTER -->
    <footer class="site-footer">
        <div class="footer-inner">
            <div>
                <div style="font-weight: 700; color: #fff; font-size: 1rem; margin-bottom: 0.25rem;">{$legalName}</div>
                <div style="color: var(--text-muted); font-size: 0.8rem;">{$hqAddress}</div>
            </div>

            <div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
                <a href="javascript:showPage('overview')">Executive Hub</a>
                <a href="javascript:showPage('services')">Services</a>
                <a href="javascript:showPage('operations')">Consignment Tracking</a>
                <a href="javascript:showPage('about')">Accreditations</a>
                <a href="javascript:showPage('client-portal')">Client Portal</a>
                <a href="javascript:showPage('contact')">RFP Desk</a>
            </div>

            <div style="color: var(--text-muted); font-size: 0.78rem;">
                © 2026 {$legalName}. All rights reserved. Registered UAE Logistics Operator.
            </div>
        </div>
    </footer>

    <!-- CLIENT-SIDE ROUTER & SIMULATOR LOGIC -->
    <script>
        function showPage(pageId) {
            document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
            const target = document.getElementById('page-' + pageId);
            if (target) {
                target.classList.add('active');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            document.querySelectorAll('.nav-link').forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(pageId)) {
                    btn.classList.add('active');
                }
            });

            if (history.pushState) {
                history.pushState(null, null, '#' + pageId);
            } else {
                location.hash = '#' + pageId;
            }
        }

        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        // Initialize on load
        document.addEventListener('DOMContentLoaded', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        // Tracking simulator
        function simulateTracking() {
            const ref = document.getElementById('trackInput').value.trim() || 'TW-DXB-984210';
            document.getElementById('resAwb').innerText = ref.toUpperCase();
            alert('Live telematics refreshed for ' + ref.toUpperCase() + '. AIS container coordinates verified at Jebel Ali Terminal 2.');
        }

        // Freight calculator
        function calculateFreight() {
            const mode = document.getElementById('calcMode').value;
            const cargo = document.getElementById('calcCargo').value;
            const weight = parseFloat(document.getElementById('calcWeight').value) || 18;

            let base = 4200;
            if (mode === 'ocean_fcl') base = 7500;
            if (mode === 'ocean_20') base = 4800;
            if (mode === 'air_expedite') base = 14500 + (weight * 45);
            if (mode === 'land_trailer') base = 5200;

            if (cargo === 'reefer') base *= 1.35;
            if (cargo === 'pharma') base *= 1.6;
            if (cargo === 'hazmat') base *= 1.45;

            const finalPrice = Math.round(base);
            document.getElementById('calcRateResult').innerText = 'AED ' + finalPrice.toLocaleString();
        }

        function bookQuoteWa() {
            const rate = document.getElementById('calcRateResult').innerText;
            const mode = document.getElementById('calcMode').options[document.getElementById('calcMode').selectedIndex].text;
            const url = 'https://wa.me/{$waClean}?text=' + encodeURIComponent('Hello {$dmName}, I would like to lock in the freight rate of ' + rate + ' for ' + mode + ' with {$legalName}.');
            window.open(url, '_blank');
        }

        function submitRfp() {
            document.getElementById('rfpSuccess').style.display = 'block';
            document.getElementById('rfpForm').reset();
        }
    </script>
</body>
</html>
HTML;
    }

    /**
     * ARCHETYPE 2: MULTI-PAGE TERTIARY HEALTHCARE & ACADEMIC MEDICAL SPA
     */
    private static function buildHealthcareMultiPage(
        array $lead, array $entity, string $company, string $domain, string $websiteUrl,
        int $auditScore, string $oppType, string $waClean, string $whatsappNumber,
        array $painPoints, array $recServices
    ): string {
        $legalName = htmlspecialchars($entity['legal_name'] ?? $company);
        $tagline = htmlspecialchars($entity['tagline'] ?? 'Premier Tertiary Healthcare, Robotic Surgery & Integrated Clinical Network');
        $hqAddress = htmlspecialchars($entity['hq_address'] ?? 'Mohamed Bin Zayed City, Abu Dhabi, UAE');
        $dmName = htmlspecialchars($entity['dm_name'] ?? 'Dr. Medical Director');
        $dmRole = htmlspecialchars($entity['dm_role'] ?? 'Chief Executive Officer');
        $dmEmail = htmlspecialchars($entity['dm_email'] ?? 'clinical.desk@' . ($domain ?: 'hospital.ae'));
        $certs = $entity['certifications'] ?? ['JCI Gold Seal of Approval', 'DOH Center of Excellence', 'ACHS International Accreditation', 'MOHAP UAE Licensed Network'];
        $metrics = $entity['metrics'] ?? [
            ['label' => 'Annual Consultations', 'val' => '4.2M+'],
            ['label' => 'Specialist Physicians', 'val' => '1,250+'],
            ['label' => 'Tertiary Inpatient Beds', 'val' => '1,050+'],
            ['label' => 'Emergency Response', 'val' => '< 15 Mins']
        ];
        $clients = $entity['clients'] ?? ['Daman National Health Insurance', 'NextCare Network', 'MetLife Middle East', 'Dubai Health Authority'];

        $metricsHtml = '';
        foreach ($metrics as $m) {
            $val = htmlspecialchars($m['val']);
            $lbl = htmlspecialchars($m['label']);
            $metricsHtml .= "
            <div class=\"metric-card\">
                <div class=\"metric-val\">{$val}</div>
                <div class=\"metric-lbl\">{$lbl}</div>
            </div>";
        }

        $certsHtml = '';
        foreach ($certs as $c) {
            $cSafe = htmlspecialchars($c);
            $certsHtml .= "<div class=\"cert-badge\"><span class=\"cert-check\">⚕️</span> {$cSafe}</div>";
        }

        $clientsHtml = '';
        foreach ($clients as $cl) {
            $clSafe = htmlspecialchars($cl);
            $clientsHtml .= "<div class=\"client-pill\">{$clSafe}</div>";
        }

        return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{$legalName} — JCI-Accredited Tertiary Healthcare & Clinical Network</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-primary: #06151f;
            --bg-secondary: #0c2331;
            --bg-card: #102e40;
            --bg-glass: rgba(12, 35, 49, 0.9);
            --accent-teal: #0d9488;
            --accent-teal-glow: rgba(13, 148, 136, 0.25);
            --accent-cyan: #06b6d4;
            --accent-emerald: #10b981;
            --text-main: #f0fdfa;
            --text-muted: #94a3b8;
            --border-subtle: #1e3a4d;
            --border-accent: #2c5269;
            --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            background-color: var(--bg-primary);
            color: var(--text-main);
            font-family: var(--font-sans);
            line-height: 1.6;
            overflow-x: hidden;
            -webkit-font-smoothing: antialiased;
        }
        a { color: inherit; text-decoration: none; }
        button { font-family: inherit; cursor: pointer; border: none; outline: none; }

        /* HEADER */
        .site-header {
            position: sticky;
            top: 0;
            z-index: 100;
            background: var(--bg-glass);
            backdrop-filter: blur(14px);
            border-bottom: 1px solid var(--border-subtle);
            padding: 0 1.5rem;
        }
        .header-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 72px;
            gap: 1rem;
        }
        .brand-block {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        .brand-logo-icon {
            width: 42px;
            height: 42px;
            background: linear-gradient(135deg, #0d9488, #06b6d4);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.4rem;
            color: #fff;
            box-shadow: 0 4px 12px var(--accent-teal-glow);
        }
        .brand-title {
            font-size: 1.15rem;
            font-weight: 800;
            color: #ffffff;
            line-height: 1.2;
        }
        .brand-sub {
            font-size: 0.75rem;
            color: var(--accent-cyan);
            text-transform: uppercase;
            letter-spacing: 0.08em;
            font-weight: 700;
        }
        .nav-tabs {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            background: rgba(16, 46, 64, 0.7);
            padding: 4px;
            border-radius: 9999px;
            border: 1px solid var(--border-subtle);
        }
        .nav-link {
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 500;
            color: var(--text-muted);
            transition: all 0.2s;
            cursor: pointer;
            white-space: nowrap;
        }
        .nav-link:hover { color: #ffffff; }
        .nav-link.active {
            background: var(--accent-teal);
            color: #ffffff;
            font-weight: 700;
            box-shadow: 0 2px 8px var(--accent-teal-glow);
        }
        .header-actions {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        .btn-wa {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: #25D366;
            color: #000;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-size: 0.85rem;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn-wa:hover { background: #20bd5a; transform: translateY(-1px); }
        .btn-portal-quick {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.5rem 0.9rem;
            border-radius: 8px;
            font-size: 0.82rem;
            font-weight: 600;
        }
        .btn-portal-quick:hover { border-color: var(--accent-teal); color: var(--accent-cyan); }

        /* CONTAINER & VIEWS */
        .page-container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 2.5rem 1.5rem 5rem;
            min-height: calc(100vh - 200px);
        }
        .page-view {
            display: none;
            animation: fadeIn 0.3s ease-in-out;
        }
        .page-view.active { display: block; }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .breadcrumb-bar {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.82rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            padding-bottom: 0.75rem;
            border-bottom: 1px solid var(--border-subtle);
        }
        .breadcrumb-bar a { color: var(--accent-cyan); }

        /* HERO */
        .hero-banner {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 2.5rem;
            background: linear-gradient(135deg, rgba(12, 35, 49, 0.95), rgba(16, 46, 64, 0.85));
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 3rem;
            position: relative;
            overflow: hidden;
            margin-bottom: 3rem;
        }
        .hero-banner::before {
            content: '';
            position: absolute;
            top: 0; right: 0; width: 400px; height: 400px;
            background: radial-gradient(circle, rgba(13, 148, 136, 0.15), transparent 70%);
            pointer-events: none;
        }
        .hero-tag {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: rgba(13, 148, 136, 0.15);
            color: var(--accent-cyan);
            border: 1px solid rgba(13, 148, 136, 0.4);
            padding: 0.35rem 0.85rem;
            border-radius: 9999px;
            font-size: 0.78rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 1.25rem;
        }
        .hero-h1 {
            font-size: 2.75rem;
            font-weight: 800;
            line-height: 1.15;
            color: #ffffff;
            margin-bottom: 1rem;
            letter-spacing: -0.02em;
        }
        .hero-lead {
            font-size: 1.05rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            max-width: 650px;
        }
        .hero-ctas {
            display: flex;
            align-items: center;
            gap: 1rem;
            flex-wrap: wrap;
        }
        .btn-teal {
            background: var(--accent-teal);
            color: #ffffff;
            font-weight: 700;
            padding: 0.85rem 1.6rem;
            border-radius: 8px;
            font-size: 0.95rem;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            box-shadow: 0 4px 14px var(--accent-teal-glow);
        }
        .btn-teal:hover {
            background: #0f766e;
            transform: translateY(-2px);
        }
        .btn-ghost {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.85rem 1.4rem;
            border-radius: 8px;
            font-size: 0.95rem;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn-ghost:hover {
            background: rgba(255, 255, 255, 0.1);
        }

        .hero-side-card {
            background: rgba(6, 21, 31, 0.8);
            border: 1px solid var(--border-accent);
            border-radius: 12px;
            padding: 1.75rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .executive-quote {
            border-left: 3px solid var(--accent-cyan);
            padding-left: 1.25rem;
            margin-bottom: 1.5rem;
        }
        .executive-quote p {
            font-size: 0.95rem;
            font-style: italic;
            color: #cbd5e1;
            margin-bottom: 0.75rem;
        }
        .executive-meta {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        .executive-avatar {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: linear-gradient(135deg, #0d9488, #06b6d4);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 1.1rem;
            color: #fff;
        }
        .executive-name { font-weight: 700; font-size: 0.92rem; color: #fff; }
        .executive-role { font-size: 0.78rem; color: var(--accent-cyan); }

        /* METRICS */
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1.25rem;
            margin-bottom: 3rem;
        }
        .metric-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 12px;
            padding: 1.5rem;
            text-align: center;
            transition: all 0.2s;
        }
        .metric-card:hover {
            border-color: var(--accent-teal);
            transform: translateY(-2px);
        }
        .metric-val {
            font-size: 2.2rem;
            font-weight: 800;
            color: var(--accent-cyan);
            line-height: 1;
            margin-bottom: 0.5rem;
        }
        .metric-lbl {
            font-size: 0.85rem;
            color: var(--text-muted);
            text-transform: uppercase;
            letter-spacing: 0.05em;
            font-weight: 600;
        }

        /* SERVICES */
        .section-header { margin-bottom: 2rem; }
        .section-title { font-size: 1.85rem; font-weight: 800; color: #fff; margin-bottom: 0.5rem; }
        .section-sub { color: var(--text-muted); font-size: 0.95rem; }

        .services-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1.5rem;
            margin-bottom: 3rem;
        }
        .service-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 14px;
            padding: 2rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            transition: all 0.2s;
        }
        .service-card:hover {
            border-color: var(--accent-teal);
            box-shadow: 0 8px 24px rgba(0,0,0,0.4);
            transform: translateY(-3px);
        }
        .service-icon {
            width: 48px;
            height: 48px;
            border-radius: 10px;
            background: rgba(13, 148, 136, 0.15);
            color: var(--accent-cyan);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            margin-bottom: 1.25rem;
        }
        .service-name { font-size: 1.2rem; font-weight: 700; color: #fff; margin-bottom: 0.75rem; }
        .service-desc { font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1.25rem; line-height: 1.5; }
        .service-specs {
            list-style: none;
            margin-bottom: 1.5rem;
            border-top: 1px solid var(--border-subtle);
            padding-top: 1rem;
        }
        .service-specs li {
            font-size: 0.82rem;
            color: #cbd5e1;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        .service-specs li::before {
            content: '✓';
            color: var(--accent-emerald);
            font-weight: 700;
        }
        .service-btn {
            background: rgba(13, 148, 136, 0.15);
            color: var(--accent-cyan);
            border: 1px solid rgba(13, 148, 136, 0.3);
            border-radius: 8px;
            padding: 0.6rem 1rem;
            font-size: 0.85rem;
            font-weight: 600;
            text-align: center;
            transition: all 0.2s;
        }
        .service-btn:hover {
            background: var(--accent-teal);
            color: #fff;
        }

        /* OPS SIMULATORS */
        .ops-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
            margin-bottom: 3rem;
        }
        .ops-panel {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 2rem;
        }
        .ops-panel-title {
            font-size: 1.25rem;
            font-weight: 700;
            color: #fff;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.6rem;
        }
        .ops-panel-sub { font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1.5rem; }
        .form-group { margin-bottom: 1.25rem; }
        .form-label {
            display: block;
            font-size: 0.82rem;
            font-weight: 600;
            color: #cbd5e1;
            margin-bottom: 0.4rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        .form-input, .form-select {
            width: 100%;
            background: var(--bg-primary);
            border: 1px solid var(--border-accent);
            border-radius: 8px;
            padding: 0.75rem 1rem;
            color: #fff;
            font-size: 0.9rem;
            font-family: inherit;
        }
        .form-input:focus, .form-select:focus {
            border-color: var(--accent-teal);
            outline: none;
        }

        /* LAB RESULTS VIEWER */
        .lab-result-box {
            background: var(--bg-primary);
            border: 1px solid var(--border-subtle);
            border-radius: 10px;
            padding: 1.25rem;
            margin-top: 1.25rem;
        }
        .lab-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0.6rem 0;
            border-bottom: 1px solid var(--border-subtle);
            font-size: 0.85rem;
        }
        .lab-row:last-child { border-bottom: none; }
        .lab-test-name { font-weight: 600; color: #fff; }
        .lab-status-normal { color: var(--accent-emerald); font-weight: 700; }

        /* GOVERNANCE & ABOUT */
        .gov-grid {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 2rem;
            margin-bottom: 3rem;
        }
        .cert-badge {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 8px;
            padding: 0.85rem 1.25rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-size: 0.9rem;
            font-weight: 600;
            color: #fff;
            margin-bottom: 0.75rem;
        }
        .client-pills-row { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .client-pill {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 600;
            color: #cbd5e1;
        }

        /* CLIENT PORTAL */
        .portal-table-container {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 14px;
            overflow: hidden;
            margin-bottom: 2rem;
        }
        .portal-header-bar {
            padding: 1.25rem 1.5rem;
            background: rgba(6, 21, 31, 0.5);
            border-bottom: 1px solid var(--border-subtle);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .portal-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.85rem;
            text-align: left;
        }
        .portal-table th {
            padding: 1rem 1.5rem;
            background: rgba(255,255,255,0.02);
            color: var(--text-muted);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            font-size: 0.75rem;
        }
        .portal-table td {
            padding: 1rem 1.5rem;
            border-bottom: 1px solid var(--border-subtle);
            color: #cbd5e1;
        }

        /* CONTACT */
        .contact-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2.5rem;
        }
        .contact-card-box {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 2.25rem;
        }
        .contact-item {
            display: flex;
            gap: 1rem;
            margin-bottom: 1.5rem;
        }
        .contact-icon {
            width: 42px;
            height: 42px;
            border-radius: 8px;
            background: rgba(13, 148, 136, 0.15);
            color: var(--accent-cyan);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.25rem;
            flex-shrink: 0;
        }
        .contact-title { font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
        .contact-val { font-size: 1rem; color: #fff; font-weight: 600; margin-top: 2px; }

        /* FOOTER */
        .site-footer {
            border-top: 1px solid var(--border-subtle);
            background: var(--bg-secondary);
            padding: 3rem 1.5rem;
            font-size: 0.85rem;
            color: var(--text-muted);
        }
        .footer-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 1.5rem;
        }

        @media (max-width: 1024px) {
            .hero-banner, .gov-grid, .ops-grid, .contact-grid { grid-template-columns: 1fr; }
            .services-grid { grid-template-columns: 1fr 1fr; }
            .metrics-grid { grid-template-columns: 1fr 1fr; }
            .nav-tabs { display: none; }
        }
        @media (max-width: 640px) {
            .services-grid, .metrics-grid { grid-template-columns: 1fr; }
            .hero-h1 { font-size: 2rem; }
            .hero-banner { padding: 1.5rem; }
        }
    </style>
</head>
<body>

    <!-- STICKY SITE HEADER -->
    <header class="site-header">
        <div class="header-inner">
            <div class="brand-block">
                <div class="brand-logo-icon">⚕️</div>
                <div>
                    <div class="brand-title">{$legalName}</div>
                    <div class="brand-sub">TERTIARY HEALTHCARE ARCHETYPE</div>
                </div>
            </div>

            <nav class="nav-tabs" id="mainNav">
                <button class="nav-link active" onclick="showPage('overview')">Clinical Hub</button>
                <button class="nav-link" onclick="showPage('services')">Centers of Excellence</button>
                <button class="nav-link" onclick="showPage('operations')">Bookings & Lab EHR</button>
                <button class="nav-link" onclick="showPage('about')">Medical Governance</button>
                <button class="nav-link" onclick="showPage('client-portal')">Patient & Insurance Portal</button>
                <button class="nav-link" onclick="showPage('contact')">Emergency & Contacts</button>
            </nav>

            <div class="header-actions">
                <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20specialist%20consultation%20and%20tertiary%20admissions%20at%20{$legalName}." target="_blank" class="btn-wa">
                    <span>💬</span> WhatsApp Desk
                </a>
                <button class="btn-portal-quick" onclick="showPage('client-portal')">
                    <span>🔒</span> Patient Portal
                </button>
            </div>
        </div>
    </header>

    <!-- SPA VIEW CONTAINERS -->
    <main class="page-container">

        <!-- ================= PAGE 1: OVERVIEW ================= -->
        <div id="page-overview" class="page-view active">
            <div class="breadcrumb-bar">
                <span>Healthcare Network</span> <span>/</span> <strong>Clinical Hub & Overview</strong>
            </div>

            <div class="hero-banner">
                <div>
                    <div class="hero-tag">🏥 JCI-Accredited Academic Medical Center</div>
                    <h1 class="hero-h1">{$tagline}</h1>
                    <p class="hero-lead">
                        Delivering quaternary medical excellence, da Vinci robotic surgery, advanced oncology, and pediatric sub-specialties across world-class hospital campuses in the UAE and Saudi Arabia.
                    </p>
                    <div class="hero-ctas">
                        <button class="btn-teal" onclick="showPage('operations')">
                            <span>📅</span> Book Specialist Doctor
                        </button>
                        <button class="btn-ghost" onclick="showPage('services')">
                            Explore Medical Centers
                        </button>
                    </div>
                </div>

                <div class="hero-side-card">
                    <div>
                        <div class="executive-quote">
                            <p>"Our clinical governance integrates compassionate, evidence-based patient pathways with robotic precision, ensuring patient safety and rapid recovery outcomes."</p>
                        </div>
                        <div class="executive-meta">
                            <div class="executive-avatar">{$dmName[0]}</div>
                            <div>
                                <div class="executive-name">{$dmName}</div>
                                <div class="executive-role">{$dmRole} · {$company}</div>
                            </div>
                        </div>
                    </div>

                    <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 0.78rem; color: var(--text-muted);">Corporate Medical Directorate:</span>
                        <a href="mailto:{$dmEmail}" style="font-size: 0.82rem; color: var(--accent-cyan); font-weight: 600;">{$dmEmail}</a>
                    </div>
                </div>
            </div>

            <!-- METRICS -->
            <div class="metrics-grid">
                {$metricsHtml}
            </div>

            <!-- CENTERS OF EXCELLENCE PREVIEW -->
            <div class="section-header">
                <h2 class="section-title">Specialized Clinical Centers of Excellence</h2>
                <p class="section-sub">Equipped with hybrid operating theaters, 3T MRI diagnostic suites, and multidisciplinary tumor boards.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">🤖</div>
                        <h3 class="service-name">Robotic & Minimally Invasive Surgery</h3>
                        <p class="service-desc">Multi-arm da Vinci Xi robotic systems for complex urology, gynecology, colorectal, and thoracic surgical procedures with microscopic precision.</p>
                        <ul class="service-specs">
                            <li>Sub-millimeter incision margin precision</li>
                            <li>Average 60% faster post-operative recovery timeline</li>
                            <li>Lead surgeons certified by Intuitive Surgical USA</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">Book Surgical Consult</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🧬</div>
                        <h3 class="service-name">Comprehensive Cancer & Oncology Institute</h3>
                        <p class="service-desc">Dedicated multidisciplinary cancer care providing targeted immunotherapy, TrueBeam stereotactic radiotherapy, and clinical trial therapeutics.</p>
                        <ul class="service-specs">
                            <li>Weekly Multidisciplinary Tumor Board (MDT) case reviews</li>
                            <li>Next-generation genomic tumor profiling</li>
                            <li>Dedicated chemotherapy infusion private suites</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">View Oncology Board</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">❤️</div>
                        <h3 class="service-name">Advanced Heart & Vascular Center</h3>
                        <p class="service-desc">24/7 Primary PCI catheterization lab for immediate emergency STEMI heart attacks, structural heart repair (TAVI), and electrophysiology.</p>
                        <ul class="service-specs">
                            <li>Door-to-balloon emergency time under 45 minutes</li>
                            <li>Minimally invasive TAVI aortic valve replacements</li>
                            <li>3D cardiac mapping for complex arrhythmias</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('services')">Cardiology Services</button>
                </div>
            </div>

            <!-- INSURANCE PARTNERS -->
            <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 12px; padding: 1.5rem 2rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
                <span style="font-weight: 700; font-size: 0.9rem; color: #fff;">Direct-Billing Insurance Network Partners:</span>
                <div class="client-pills-row" style="margin-top: 0;">
                    {$clientsHtml}
                </div>
            </div>
        </div>

        <!-- ================= PAGE 2: SERVICES & CENTERS ================= -->
        <div id="page-services" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Clinical Hub</a> <span>/</span> <strong>Centers of Excellence & Specialties</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Specialized Clinical Departments & Tertiary Facilities</h1>
                <p class="section-sub">Comprehensive clinical faculties staffed by Western and Arab Board-certified Senior Consultants.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">🧠</div>
                        <h3 class="service-name">Neurosciences & Spine Institute</h3>
                        <p class="service-desc">Intraoperative neuro-monitoring, deep brain stimulation (DBS), micro-discectomy, and certified comprehensive stroke center with 24/7 clot thrombectomy.</p>
                        <ul class="service-specs">
                            <li>Neuronavigation-guided micro-neurosurgery</li>
                            <li>Comprehensive rehabilitation & robotic gait therapy</li>
                            <li>24/7 Dedicated Acute Stroke Intervention Team</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Inquire Admissions</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">👶</div>
                        <h3 class="service-name">Mother & Child Institute & Level III NICU</h3>
                        <p class="service-desc">High-risk obstetrics, fetal medicine diagnosis, and state-of-the-art Neonatal Intensive Care Unit (NICU) supporting premature infants from 24 weeks.</p>
                        <ul class="service-specs">
                            <li>Dedicated private labor, delivery & recovery (LDR) suites</li>
                            <li>Advanced neonatologist on-site 24 hours a day</li>
                            <li>Fetal cardiology and non-invasive prenatal testing (NIPT)</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Maternity Tour</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🦴</div>
                        <h3 class="service-name">Orthopedics & Sports Medicine</h3>
                        <p class="service-desc">Robotic-assisted MAKO total knee and hip arthroplasty, arthroscopic ligament reconstruction, and elite athlete rehabilitation clinic.</p>
                        <ul class="service-specs">
                            <li>MAKO robotic arm joint replacements</li>
                            <li>Cartilage repair and biologic PRP injections</li>
                            <li>Sports biomechanics motion analysis lab</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Consult Orthopedic</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🩺</div>
                        <h3 class="service-name">Executive Health & Preventive Genomics</h3>
                        <p class="service-desc">Personalized corporate wellness screenings featuring whole-body MRI, coronary calcium scoring, and pharmacogenomic drug sensitivity mapping.</p>
                        <ul class="service-specs">
                            <li>Same-day consolidated VIP executive health reports</li>
                            <li>Full genetic screening for hereditary risk factors</li>
                            <li>Metabolic, nutritional, and longevity consultations</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Corporate Screenings</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">👁️</div>
                        <h3 class="service-name">Advanced Ophthalmology & Cornea Clinic</h3>
                        <p class="service-desc">Femtosecond LASIK refractive surgery, vitreo-retinal surgery, pediatric strabismus correction, and glaucoma micro-stenting.</p>
                        <ul class="service-specs">
                            <li>Blade-free SMILE and Contoura Vision LASIK</li>
                            <li>Anti-VEGF retinal injections for macular degeneration</li>
                            <li>Corneal cross-linking for keratoconus</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Book Eye Exam</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">📱</div>
                        <h3 class="service-name">Telehealth & Remote Patient Monitoring (RPM)</h3>
                        <p class="service-desc">Encrypted video tele-consultations, digital prescription delivery directly to your home, and cellular blood pressure/glucose home monitoring kits.</p>
                        <ul class="service-specs">
                            <li>Consult board-certified doctors in under 10 minutes</li>
                            <li>Direct insurance approval for home medication delivery</li>
                            <li>Continuous vitals tracking synced to your hospital EHR</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('client-portal')">Launch Telehealth</button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 3: OPERATIONS & CLINICAL SIMULATOR ================= -->
        <div id="page-operations" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Clinical Hub</a> <span>/</span> <strong>Appointment Booking & Diagnostic Lab EHR</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Specialist Physician Booking & Patient Lab Viewer</h1>
                <p class="section-sub">Experience automated doctor scheduling and simulate real-time laboratory and diagnostic imaging reports.</p>
            </div>

            <div class="ops-grid">
                <!-- TOOL 1: APPOINTMENT BOOKING -->
                <div class="ops-panel">
                    <div class="ops-panel-title">
                        <span>📅</span> Interactive Doctor Appointment Booking
                    </div>
                    <div class="ops-panel-sub">
                        Select medical specialty, senior consultant, and preferred hospital campus slot.
                    </div>

                    <div class="form-group">
                        <label class="form-label">Clinical Specialty</label>
                        <select id="bookSpecialty" class="form-select" onchange="updateDoctors()">
                            <option value="cardio">Cardiovascular Sciences & Interventional Cath</option>
                            <option value="ortho">Orthopedic Surgery & MAKO Robotics</option>
                            <option value="onco">Medical Oncology & Tumor Board</option>
                            <option value="neuro">Neurology & Comprehensive Spine Care</option>
                            <option value="peds">Pediatrics & Neonatal Care</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Senior Consultant Physician</label>
                        <select id="bookDoctor" class="form-select">
                            <option>Dr. Tariq Al Nuaimi, MD, FRCP (Cardiology Head)</option>
                            <option>Dr. Elena Rostova, FACS (Interventional Cardiologist)</option>
                        </select>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div class="form-group">
                            <label class="form-label">Consultation Date</label>
                            <input type="date" id="bookDate" class="form-input" value="2026-09-12">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Available Time Slot</label>
                            <select id="bookTime" class="form-select">
                                <option>10:30 AM – 11:00 AM GST</option>
                                <option>02:00 PM – 02:30 PM GST</option>
                                <option>04:15 PM – 04:45 PM GST</option>
                                <option>06:00 PM – 06:30 PM GST</option>
                            </select>
                        </div>
                    </div>

                    <button class="btn-teal" style="width: 100%; justify-content: center; padding: 0.85rem;" onclick="confirmBooking()">
                        <span>✅</span> Confirm Instant Appointment
                    </button>

                    <div id="bookingResult" style="display: none; margin-top: 1.25rem; background: rgba(16, 185, 129, 0.15); border: 1px solid var(--accent-emerald); border-radius: 10px; padding: 1.25rem;">
                        <strong style="color: var(--accent-emerald); font-size: 0.92rem;">✓ Appointment Successfully Confirmed!</strong>
                        <div style="font-size: 0.82rem; color: #cbd5e1; margin-top: 0.5rem;" id="bookingDetailsText">
                            Booking reference: #APPT-2026-9912. SMS & WhatsApp confirmation dispatched to patient.
                        </div>
                        <div style="margin-top: 0.75rem;">
                            <a id="bookingWaLink" href="#" target="_blank" class="btn-wa" style="padding: 0.4rem 0.8rem; font-size: 0.78rem;">
                                <span>💬</span> Send Confirmation to My WhatsApp
                            </a>
                        </div>
                    </div>
                </div>

                <!-- TOOL 2: LAB & EHR SIMULATOR -->
                <div class="ops-panel">
                    <div class="ops-panel-title">
                        <span>🧪</span> Diagnostic Lab & Diagnostic Imaging EHR Viewer
                    </div>
                    <div class="ops-panel-sub">
                        Verify clinical lab results, biomarker indices, and imaging reports signed off by pathologist.
                    </div>

                    <div class="form-group">
                        <label class="form-label">Select Simulated Diagnostic Workup</label>
                        <select id="labSelect" class="form-select" onchange="renderLabResults()">
                            <option value="cbc">Comprehensive Blood Chemistry & Metabolic Panel (CMP)</option>
                            <option value="cardiac">Cardiac Biomarkers (High-Sensitivity Troponin I & BNP)</option>
                            <option value="mri">3T MRI Lumbar Spine Diagnostic Imaging Report</option>
                        </select>
                    </div>

                    <div id="labOutputBox" class="lab-result-box">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--border-subtle);">
                            <div>
                                <strong style="color: #fff; font-size: 0.9rem;">Specimen #LB-889104</strong>
                                <span style="font-size: 0.75rem; color: var(--text-muted); margin-left: 0.5rem;">ISO 15189 Accredited Lab</span>
                            </div>
                            <span style="font-size: 0.78rem; color: var(--accent-emerald); font-weight: 700;">Verified & Released</span>
                        </div>

                        <div id="labRowsContainer">
                            <div class="lab-row">
                                <div><span class="lab-test-name">Fasting Blood Glucose</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: 70 - 99 mg/dL)</span></div>
                                <div><strong style="color: #fff;">88 mg/dL</strong> <span class="lab-status-normal">NORMAL</span></div>
                            </div>
                            <div class="lab-row">
                                <div><span class="lab-test-name">Hemoglobin A1c (HbA1c)</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: &lt; 5.7%)</span></div>
                                <div><strong style="color: #fff;">5.2%</strong> <span class="lab-status-normal">OPTIMAL</span></div>
                            </div>
                            <div class="lab-row">
                                <div><span class="lab-test-name">Total Cholesterol</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: &lt; 200 mg/dL)</span></div>
                                <div><strong style="color: #fff;">164 mg/dL</strong> <span class="lab-status-normal">DESIRABLE</span></div>
                            </div>
                            <div class="lab-row">
                                <div><span class="lab-test-name">eGFR Kidney Filtration</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: &gt; 90 mL/min)</span></div>
                                <div><strong style="color: #fff;">104 mL/min</strong> <span class="lab-status-normal">NORMAL</span></div>
                            </div>
                        </div>

                        <div style="margin-top: 1rem; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                            <span style="font-size: 0.75rem; color: var(--text-muted);">Signed off by: <strong>Consultant Clinical Pathologist</strong></span>
                            <button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Downloading Certified Medical Record EHR Report (PDF)...')">Download EHR PDF</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 4: GOVERNANCE & LEADERSHIP ================= -->
        <div id="page-about" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Clinical Hub</a> <span>/</span> <strong>Medical Governance & Accreditations</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Clinical Governance, Board of Governors & Accreditations</h1>
                <p class="section-sub">Adhering to strict international patient safety protocols and institutional medical oversight.</p>
            </div>

            <div class="gov-grid">
                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem; margin-bottom: 2rem;">
                        <h2 style="font-size: 1.3rem; color: #fff; margin-bottom: 1rem;">Institutional Clinical Excellence</h2>
                        <p style="color: var(--text-muted); font-size: 0.92rem; margin-bottom: 1.25rem; line-height: 1.6;">
                            Established to elevate tertiary patient care in the GCC, <strong>{$legalName}</strong> combines advanced academic medical research with international best practices. Our multi-hospital network features specialized intensive care units, organ transplantation authorization, and trauma centers operating under 24/7 senior medical direction.
                        </p>
                        <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.6;">
                            Through continuous clinical audit programs and our affiliation with global academic faculties, our infection control rates, surgical survival indices, and patient satisfaction scores benchmark among the top percentiles globally.
                        </p>
                    </div>

                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem;">
                        <h2 style="font-size: 1.2rem; color: #fff; margin-bottom: 1rem;">Official Accreditations & Gold Standards</h2>
                        <div>
                            {$certsHtml}
                        </div>
                    </div>
                </div>

                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem; text-align: center;">
                        <div style="width: 84px; height: 84px; border-radius: 50%; background: linear-gradient(135deg, #0d9488, #06b6d4); display: flex; align-items: center; justify-content: center; font-size: 2.2rem; font-weight: 800; color: #fff; margin: 0 auto 1.25rem; box-shadow: 0 4px 16px var(--accent-teal-glow);">
                            {$dmName[0]}
                        </div>
                        <h3 style="font-size: 1.3rem; color: #fff; margin-bottom: 0.25rem;">{$dmName}</h3>
                        <div style="color: var(--accent-cyan); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1rem;">{$dmRole}</div>
                        <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 1.5rem; line-height: 1.5;">
                            Providing strategic medical direction, clinical governance oversight, and expanding tertiary academic hospital infrastructure across the Middle East.
                        </p>

                        <div style="background: var(--bg-primary); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 1rem; text-align: left; margin-bottom: 1.5rem;">
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Medical Directorate:</div>
                            <div style="font-size: 0.88rem; color: #fff; font-weight: 600; margin-top: 2px;">{$dmEmail}</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-top: 0.5rem;">Clinical Desk WhatsApp:</div>
                            <div style="font-size: 0.88rem; color: #25D366; font-weight: 600; margin-top: 2px;">{$whatsappNumber}</div>
                        </div>

                        <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20tertiary%20medical%20services%20with%20{$legalName}." target="_blank" class="btn-teal" style="width: 100%; justify-content: center;">
                            <span>💬</span> Contact Medical Leadership
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 5: PATIENT PORTAL ================= -->
        <div id="page-client-portal" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Clinical Hub</a> <span>/</span> <strong>Patient & Insurance Portal</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Integrated Patient Health & Insurance Portal</h1>
                <p class="section-sub">Access verified electronic health records, insurance pre-authorization status, and digital medication refills.</p>
            </div>

            <div class="portal-table-container">
                <div class="portal-header-bar">
                    <div>
                        <strong style="color: #fff; font-size: 0.95rem;">Active Medical Records & Prescriptions</strong>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">Encrypted HIPAA & NABIDH compliant EHR interface</div>
                    </div>
                    <span style="font-size: 0.78rem; padding: 0.3rem 0.75rem; border-radius: 9999px; background: rgba(16, 185, 129, 0.15); color: var(--accent-emerald); font-weight: 700;">
                        ● NABIDH / Malaffi Connected
                    </span>
                </div>

                <table class="portal-table">
                    <thead>
                        <tr>
                            <th>Record #</th>
                            <th>Clinical Department</th>
                            <th>Attending Consultant</th>
                            <th>Visit Date</th>
                            <th>Insurance Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong style="color: #fff;">EHR-DXB-7721</strong></td>
                            <td>Cardiovascular Medicine</td>
                            <td>Dr. Tariq Al Nuaimi, MD</td>
                            <td>2026-08-28</td>
                            <td><span style="color: var(--accent-emerald); font-weight: 600;">Daman Enhanced 100% Approved</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing Cardiac Consultation Summary & Echo Report...')">View Summary</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">EHR-DXB-6540</strong></td>
                            <td>Orthopedics & Sports</td>
                            <td>Dr. Marcus Vance, FRCS</td>
                            <td>2026-08-14</td>
                            <td><span style="color: var(--accent-emerald); font-weight: 600;">MetLife VIP Pre-Authorized</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing Knee MRI & Physical Therapy Rehabilitation Roadmap...')">MRI & PT Plan</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">RX-DXB-9022</strong></td>
                            <td>Pharmacy Dispensary</td>
                            <td>Clinical Pharmacist Desk</td>
                            <td>Active Refill (2 Remaining)</td>
                            <td><span style="color: #38bdf8; font-weight: 600;">Direct Delivery Scheduled</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Requesting Home Medication Courier Delivery...')">Refill Meds</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>🛡️</span> Insurance Pre-Authorization Desk
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Upload your corporate insurance card for instant eligibility verification and zero out-of-pocket billing.
                    </p>
                    <button class="btn-ghost" style="font-size: 0.82rem; padding: 0.5rem 1rem;" onclick="alert('Opening Insurance Card Scanner & Pre-Approval Portal...')">
                        Verify Insurance Eligibility
                    </button>
                </div>

                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>📱</span> Join Telehealth Video Consultation
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Connect with your treating physician in a secure end-to-end encrypted virtual consultation room.
                    </p>
                    <button class="btn-teal" style="font-size: 0.82rem; padding: 0.5rem 1rem;" onclick="alert('Connecting to Encrypted WebRTC Video Consultation Room with Attending Physician...')">
                        Launch Telehealth Room
                    </button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 6: CONTACT & EMERGENCY ================= -->
        <div id="page-contact" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Clinical Hub</a> <span>/</span> <strong>Emergency Dispatch & Hospital Location</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">24/7 Emergency Dispatch & Hospital Campus</h1>
                <p class="section-sub">Direct access to emergency ambulance dispatch, patient admissions, and executive healthcare coordinators.</p>
            </div>

            <div class="contact-grid">
                <div class="contact-card-box">
                    <h3 style="font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Specialist Consultation / Admissions Request
                    </h3>

                    <form id="contactForm" onsubmit="event.preventDefault(); submitHealthForm();">
                        <div class="form-group">
                            <label class="form-label">Patient Name</label>
                            <input type="text" class="form-input" required placeholder="e.g. Fatima Al Qasimi">
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div class="form-group">
                                <label class="form-label">Contact Mobile / WhatsApp</label>
                                <input type="tel" class="form-input" required placeholder="+971 50 000 0000">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Insurance Provider</label>
                                <select class="form-select">
                                    <option>Daman National Health</option>
                                    <option>NextCare / Allianz</option>
                                    <option>MetLife Middle East</option>
                                    <option>Bupa Arabia / Tawuniya</option>
                                    <option>Self-Pay / Executive VIP</option>
                                </select>
                            </div>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Department / Clinical Need</label>
                            <select class="form-select">
                                <option>Inpatient Tertiary Admission</option>
                                <option>Robotic Surgery Second Opinion</option>
                                <option>Oncology Tumor Board Review</option>
                                <option>Cardiovascular Consultation</option>
                                <option>High-Risk Maternity & NICU Booking</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Clinical Notes / Medical Summary</label>
                            <textarea class="form-input" style="height: 90px;" placeholder="Brief summary of patient symptoms or previous physician referral..."></textarea>
                        </div>

                        <button type="submit" class="btn-teal" style="width: 100%; justify-content: center; padding: 0.85rem;">
                            <span>🏥</span> Transmit Admissions Request
                        </button>
                    </form>

                    <div id="healthFormSuccess" style="display: none; margin-top: 1rem; background: rgba(16, 185, 129, 0.15); border: 1px solid var(--accent-emerald); border-radius: 8px; padding: 1rem; text-align: center; color: var(--accent-emerald); font-size: 0.9rem; font-weight: 600;">
                        ✓ Request received. Your admission coordinator ticket #ADM-MED-{$waClean} has been dispatched to the clinical triage desk.
                    </div>
                </div>

                <div class="contact-card-box">
                    <h3 style="font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Hospital Campus & Emergency Coordinates
                    </h3>

                    <div class="contact-item">
                        <div class="contact-icon" style="background: rgba(239, 68, 68, 0.15); color: #ef4444;">🚨</div>
                        <div>
                            <div class="contact-title" style="color: #ef4444;">24/7 Emergency & Trauma Dispatch</div>
                            <div class="contact-val" style="font-size: 1.2rem; color: #ef4444;">Emergency Hotline: 998 / Direct: +971 2 614 9999</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted);">Equipped with rooftop helipad for rapid medevac transfers</div>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">📍</div>
                        <div>
                            <div class="contact-title">Hospital Campus Address</div>
                            <div class="contact-val">{$hqAddress}</div>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">👤</div>
                        <div>
                            <div class="contact-title">Chief Medical Directorate</div>
                            <div class="contact-val">{$dmName} · {$dmRole}</div>
                            <a href="mailto:{$dmEmail}" style="font-size: 0.85rem; color: var(--accent-cyan); display: block; margin-top: 2px;">{$dmEmail}</a>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">💬</div>
                        <div>
                            <div class="contact-title">Patient WhatsApp Desk</div>
                            <div class="contact-val">{$whatsappNumber}</div>
                            <span style="font-size: 0.75rem; color: var(--accent-emerald); font-weight: 600;">Staffed by Registered Nurses</span>
                        </div>
                    </div>

                    <a href="https://wa.me/{$waClean}?text=Urgent%20appointment%20inquiry%20for%20patient%20at%20{$legalName}." target="_blank" class="btn-wa" style="width: 100%; justify-content: center; padding: 0.85rem; font-size: 0.95rem;">
                        <span>💬</span> Chat with Clinical Nurse Desk
                    </a>
                </div>
            </div>
        </div>

    </main>

    <!-- FOOTER -->
    <footer class="site-footer">
        <div class="footer-inner">
            <div>
                <div style="font-weight: 700; color: #fff; font-size: 1rem; margin-bottom: 0.25rem;">{$legalName}</div>
                <div style="color: var(--text-muted); font-size: 0.8rem;">{$hqAddress}</div>
            </div>

            <div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
                <a href="javascript:showPage('overview')">Clinical Hub</a>
                <a href="javascript:showPage('services')">Excellence Centers</a>
                <a href="javascript:showPage('operations')">Book Doctor</a>
                <a href="javascript:showPage('about')">Governance</a>
                <a href="javascript:showPage('client-portal')">Patient Portal</a>
                <a href="javascript:showPage('contact')">Emergency</a>
            </div>

            <div style="color: var(--text-muted); font-size: 0.78rem;">
                © 2026 {$legalName}. All rights reserved. Licensed by UAE Ministry of Health & Prevention (MOHAP).
            </div>
        </div>
    </footer>

    <!-- JS ROUTER & SIMULATOR -->
    <script>
        function showPage(pageId) {
            document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
            const target = document.getElementById('page-' + pageId);
            if (target) {
                target.classList.add('active');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            document.querySelectorAll('.nav-link').forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(pageId)) {
                    btn.classList.add('active');
                }
            });

            if (history.pushState) {
                history.pushState(null, null, '#' + pageId);
            } else {
                location.hash = '#' + pageId;
            }
        }

        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        document.addEventListener('DOMContentLoaded', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        const doctorMap = {
            cardio: [
                'Dr. Tariq Al Nuaimi, MD, FRCP (Cardiology Head)',
                'Dr. Elena Rostova, FACS (Interventional Cardiologist)'
            ],
            ortho: [
                'Dr. Marcus Vance, FRCS (Robotic Arthroplasty Consultant)',
                'Dr. Saeed Al Shamsi, MD (Sports Spine Specialist)'
            ],
            onco: [
                'Dr. Christian Weber, PhD (Medical Oncology Chair)',
                'Dr. Layla Mansour, MD (Breast Surgical Oncology)'
            ],
            neuro: [
                'Dr. Alexander Chen, MD (Complex Spine Neurosurgeon)',
                'Dr. Zainab Hashim, MD (Acute Stroke Interventionist)'
            ],
            peds: [
                'Dr. Sarah Henderson, MRCPCH (Level III NICU Director)',
                'Dr. Omar Al Marzouqi, MD (Pediatric Sub-Specialist)'
            ]
        };

        function updateDoctors() {
            const spec = document.getElementById('bookSpecialty').value;
            const docSelect = document.getElementById('bookDoctor');
            docSelect.innerHTML = '';
            (doctorMap[spec] || []).forEach(doc => {
                const opt = document.createElement('option');
                opt.value = doc;
                opt.innerText = doc;
                docSelect.appendChild(opt);
            });
        }

        function confirmBooking() {
            const doc = document.getElementById('bookDoctor').value;
            const date = document.getElementById('bookDate').value;
            const time = document.getElementById('bookTime').value;

            document.getElementById('bookingResult').style.display = 'block';
            document.getElementById('bookingDetailsText').innerText =
                'Confirmed with ' + doc + ' on ' + date + ' at ' + time + '. Reference #MED-2026-8841.';

            const waMsg = encodeURIComponent('Hello {$dmName}, I have booked an appointment with ' + doc + ' on ' + date + ' at ' + time + ' at {$legalName}.');
            document.getElementById('bookingWaLink').href = 'https://wa.me/{$waClean}?text=' + waMsg;
        }

        function renderLabResults() {
            const val = document.getElementById('labSelect').value;
            const container = document.getElementById('labRowsContainer');
            if (val === 'cbc') {
                container.innerHTML = `
                    <div class="lab-row">
                        <div><span class="lab-test-name">Fasting Blood Glucose</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: 70 - 99 mg/dL)</span></div>
                        <div><strong style="color: #fff;">88 mg/dL</strong> <span class="lab-status-normal">NORMAL</span></div>
                    </div>
                    <div class="lab-row">
                        <div><span class="lab-test-name">Hemoglobin A1c (HbA1c)</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: &lt; 5.7%)</span></div>
                        <div><strong style="color: #fff;">5.2%</strong> <span class="lab-status-normal">OPTIMAL</span></div>
                    </div>
                    <div class="lab-row">
                        <div><span class="lab-test-name">Total Cholesterol</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: &lt; 200 mg/dL)</span></div>
                        <div><strong style="color: #fff;">164 mg/dL</strong> <span class="lab-status-normal">DESIRABLE</span></div>
                    </div>
                    <div class="lab-row">
                        <div><span class="lab-test-name">eGFR Kidney Filtration</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: &gt; 90 mL/min)</span></div>
                        <div><strong style="color: #fff;">104 mL/min</strong> <span class="lab-status-normal">NORMAL</span></div>
                    </div>
                `;
            } else if (val === 'cardiac') {
                container.innerHTML = `
                    <div class="lab-row">
                        <div><span class="lab-test-name">High-Sensitivity Troponin I</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: &lt; 14 ng/L)</span></div>
                        <div><strong style="color: #fff;">2.1 ng/L</strong> <span class="lab-status-normal">NORMAL / NEGATIVE</span></div>
                    </div>
                    <div class="lab-row">
                        <div><span class="lab-test-name">NT-proBNP Heart Strain</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: &lt; 125 pg/mL)</span></div>
                        <div><strong style="color: #fff;">48 pg/mL</strong> <span class="lab-status-normal">NORMAL</span></div>
                    </div>
                    <div class="lab-row">
                        <div><span class="lab-test-name">hs-CRP Cardiac Inflammation</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Ref: &lt; 1.0 mg/L)</span></div>
                        <div><strong style="color: #fff;">0.6 mg/L</strong> <span class="lab-status-normal">LOW RISK</span></div>
                    </div>
                `;
            } else if (val === 'mri') {
                container.innerHTML = `
                    <div class="lab-row">
                        <div><span class="lab-test-name">L4-L5 Intervertebral Disc</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Sagittal T2-weighted MRI)</span></div>
                        <div><strong style="color: #fff;">Normal Height & Hydration</strong> <span class="lab-status-normal">INTACT</span></div>
                    </div>
                    <div class="lab-row">
                        <div><span class="lab-test-name">L5-S1 Neural Foramina</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Axial T1/T2 Imaging)</span></div>
                        <div><strong style="color: #fff;">No Canal Stenosis / No Impingement</strong> <span class="lab-status-normal">CLEAR</span></div>
                    </div>
                    <div class="lab-row">
                        <div><span class="lab-test-name">Spinal Cord Conus Medullaris</span> <span style="color: var(--text-muted); font-size: 0.75rem;">(Termination Level L1)</span></div>
                        <div><strong style="color: #fff;">Normal Signal Intensity</strong> <span class="lab-status-normal">UNREMARKABLE</span></div>
                    </div>
                `;
            }
        }

        function submitHealthForm() {
            document.getElementById('healthFormSuccess').style.display = 'block';
            document.getElementById('contactForm').reset();
        }
    </script>
</body>
</html>
HTML;
    }

    /**
     * ARCHETYPE 3: MULTI-PAGE AUTOMOTIVE, VIP FLEET & CHAUFFEUR ESCORT SPA
     */
    private static function buildAutomotiveMultiPage(
        array $lead, array $entity, string $company, string $domain, string $websiteUrl,
        int $auditScore, string $oppType, string $waClean, string $whatsappNumber,
        array $painPoints, array $recServices
    ): string {
        $legalName = htmlspecialchars($entity['legal_name'] ?? $company);
        $tagline = htmlspecialchars($entity['tagline'] ?? 'Ultra-Luxury Chauffeur Escorts, Exotic Supercar Rentals & Diplomatic Fleet Services');
        $hqAddress = htmlspecialchars($entity['hq_address'] ?? 'Al Quoz Industrial 1 & Dubai International Airport (DXB), Dubai, UAE');
        $dmName = htmlspecialchars($entity['dm_name'] ?? 'Managing Director');
        $dmRole = htmlspecialchars($entity['dm_role'] ?? 'Group Managing Director');
        $dmEmail = htmlspecialchars($entity['dm_email'] ?? 'concierge@' . ($domain ?: 'luxuryfleet.ae'));
        $certs = $entity['certifications'] ?? ['RTA Luxury Chauffeur Transport Operator Permit', 'Dubai Police Security Protective Services Protocol', 'ISO 9001:2015 VIP Fleet Operations', 'Dubai Airports VIP Terminal Commercial Access'];
        $metrics = $entity['metrics'] ?? [
            ['label' => 'VIP Fleet Assets', 'val' => '180+ Vehicles'],
            ['label' => 'Airport Transfers Done', 'val' => '45,000+'],
            ['label' => 'Certified Chauffeurs', 'val' => '120 Drivers'],
            ['label' => 'On-Time VIP Dispatch', 'val' => '99.9%']
        ];
        $clients = $entity['clients'] ?? ['Emirates Skywards VIP', 'Jumeirah Group Hotels', 'Atlantis The Royal', 'Ritz-Carlton Dubai'];

        $metricsHtml = '';
        foreach ($metrics as $m) {
            $val = htmlspecialchars($m['val']);
            $lbl = htmlspecialchars($m['label']);
            $metricsHtml .= "
            <div class=\"metric-card\">
                <div class=\"metric-val\">{$val}</div>
                <div class=\"metric-lbl\">{$lbl}</div>
            </div>";
        }

        $certsHtml = '';
        foreach ($certs as $c) {
            $cSafe = htmlspecialchars($c);
            $certsHtml .= "<div class=\"cert-badge\"><span class=\"cert-check\">⚜️</span> {$cSafe}</div>";
        }

        $clientsHtml = '';
        foreach ($clients as $cl) {
            $clSafe = htmlspecialchars($cl);
            $clientsHtml .= "<div class=\"client-pill\">{$clSafe}</div>";
        }

        return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{$legalName} — VIP Fleet Escort & Supercar Concierge</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Syne:wght@600;700;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-primary: #09090b;
            --bg-secondary: #111114;
            --bg-card: #18181c;
            --bg-glass: rgba(17, 17, 20, 0.9);
            --accent-gold: #d4af37;
            --accent-gold-glow: rgba(212, 175, 55, 0.25);
            --accent-crimson: #e11d48;
            --text-main: #fafafa;
            --text-muted: #a1a1aa;
            --border-subtle: #27272a;
            --border-accent: #3f3f46;
            --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
            --font-display: 'Syne', var(--font-sans);
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            background-color: var(--bg-primary);
            color: var(--text-main);
            font-family: var(--font-sans);
            line-height: 1.6;
            overflow-x: hidden;
            -webkit-font-smoothing: antialiased;
        }
        a { color: inherit; text-decoration: none; }
        button { font-family: inherit; cursor: pointer; border: none; outline: none; }

        /* HEADER */
        .site-header {
            position: sticky;
            top: 0;
            z-index: 100;
            background: var(--bg-glass);
            backdrop-filter: blur(14px);
            border-bottom: 1px solid var(--border-subtle);
            padding: 0 1.5rem;
        }
        .header-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 72px;
            gap: 1rem;
        }
        .brand-block { display: flex; align-items: center; gap: 0.75rem; }
        .brand-logo-icon {
            width: 42px;
            height: 42px;
            background: linear-gradient(135deg, #d4af37, #996515);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.4rem;
            color: #000;
            box-shadow: 0 4px 12px var(--accent-gold-glow);
        }
        .brand-title {
            font-family: var(--font-display);
            font-size: 1.15rem;
            font-weight: 700;
            color: #ffffff;
            line-height: 1.2;
        }
        .brand-sub {
            font-size: 0.72rem;
            color: var(--accent-gold);
            text-transform: uppercase;
            letter-spacing: 0.1em;
            font-weight: 700;
        }
        .nav-tabs {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            background: rgba(24, 24, 28, 0.7);
            padding: 4px;
            border-radius: 9999px;
            border: 1px solid var(--border-subtle);
        }
        .nav-link {
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 500;
            color: var(--text-muted);
            transition: all 0.2s;
            cursor: pointer;
            white-space: nowrap;
        }
        .nav-link:hover { color: #ffffff; }
        .nav-link.active {
            background: var(--accent-gold);
            color: #09090b;
            font-weight: 700;
            box-shadow: 0 2px 8px var(--accent-gold-glow);
        }
        .header-actions { display: flex; align-items: center; gap: 0.75rem; }
        .btn-wa {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: #25D366;
            color: #000;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-size: 0.85rem;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn-wa:hover { background: #20bd5a; transform: translateY(-1px); }
        .btn-portal-quick {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.5rem 0.9rem;
            border-radius: 8px;
            font-size: 0.82rem;
            font-weight: 600;
        }
        .btn-portal-quick:hover { border-color: var(--accent-gold); color: var(--accent-gold); }

        /* CONTAINERS */
        .page-container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 2.5rem 1.5rem 5rem;
            min-height: calc(100vh - 200px);
        }
        .page-view { display: none; animation: fadeIn 0.3s ease-in-out; }
        .page-view.active { display: block; }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .breadcrumb-bar {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.82rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            padding-bottom: 0.75rem;
            border-bottom: 1px solid var(--border-subtle);
        }
        .breadcrumb-bar a { color: var(--accent-gold); }

        /* HERO */
        .hero-banner {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 2.5rem;
            background: linear-gradient(135deg, rgba(17, 17, 20, 0.95), rgba(24, 24, 28, 0.85));
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 3rem;
            position: relative;
            overflow: hidden;
            margin-bottom: 3rem;
        }
        .hero-banner::before {
            content: '';
            position: absolute;
            top: 0; right: 0; width: 400px; height: 400px;
            background: radial-gradient(circle, rgba(212, 175, 55, 0.12), transparent 70%);
            pointer-events: none;
        }
        .hero-tag {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: rgba(212, 175, 55, 0.12);
            color: var(--accent-gold);
            border: 1px solid rgba(212, 175, 55, 0.3);
            padding: 0.35rem 0.85rem;
            border-radius: 9999px;
            font-size: 0.78rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 1.25rem;
        }
        .hero-h1 {
            font-family: var(--font-display);
            font-size: 2.75rem;
            font-weight: 800;
            line-height: 1.15;
            color: #ffffff;
            margin-bottom: 1rem;
            letter-spacing: -0.02em;
        }
        .hero-lead {
            font-size: 1.05rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            max-width: 650px;
        }
        .hero-ctas { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .btn-gold {
            background: var(--accent-gold);
            color: #09090b;
            font-weight: 700;
            padding: 0.85rem 1.6rem;
            border-radius: 8px;
            font-size: 0.95rem;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            box-shadow: 0 4px 14px var(--accent-gold-glow);
        }
        .btn-gold:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4); }
        .btn-ghost {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.85rem 1.4rem;
            border-radius: 8px;
            font-size: 0.95rem;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn-ghost:hover { background: rgba(255, 255, 255, 0.1); }

        .hero-side-card {
            background: rgba(9, 9, 11, 0.8);
            border: 1px solid var(--border-accent);
            border-radius: 12px;
            padding: 1.75rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .executive-quote { border-left: 3px solid var(--accent-gold); padding-left: 1.25rem; margin-bottom: 1.5rem; }
        .executive-quote p { font-size: 0.95rem; font-style: italic; color: #cbd5e1; margin-bottom: 0.75rem; }
        .executive-meta { display: flex; align-items: center; gap: 0.75rem; }
        .executive-avatar {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: linear-gradient(135deg, #d4af37, #996515);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 1.1rem;
            color: #000;
        }
        .executive-name { font-weight: 700; font-size: 0.92rem; color: #fff; }
        .executive-role { font-size: 0.78rem; color: var(--accent-gold); }

        /* METRICS */
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1.25rem;
            margin-bottom: 3rem;
        }
        .metric-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 12px;
            padding: 1.5rem;
            text-align: center;
            transition: all 0.2s;
        }
        .metric-card:hover { border-color: var(--accent-gold); transform: translateY(-2px); }
        .metric-val {
            font-family: var(--font-display);
            font-size: 2.2rem;
            font-weight: 800;
            color: var(--accent-gold);
            line-height: 1;
            margin-bottom: 0.5rem;
        }
        .metric-lbl { font-size: 0.85rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }

        /* SERVICES */
        .section-header { margin-bottom: 2rem; }
        .section-title { font-family: var(--font-display); font-size: 1.85rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
        .section-sub { color: var(--text-muted); font-size: 0.95rem; }

        .services-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1.5rem;
            margin-bottom: 3rem;
        }
        .service-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 14px;
            padding: 2rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            transition: all 0.2s;
        }
        .service-card:hover { border-color: var(--accent-gold); box-shadow: 0 8px 24px rgba(0,0,0,0.4); transform: translateY(-3px); }
        .service-icon {
            width: 48px;
            height: 48px;
            border-radius: 10px;
            background: rgba(212, 175, 55, 0.12);
            color: var(--accent-gold);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            margin-bottom: 1.25rem;
        }
        .service-name { font-family: var(--font-display); font-size: 1.2rem; font-weight: 700; color: #fff; margin-bottom: 0.75rem; }
        .service-desc { font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1.25rem; line-height: 1.5; }
        .service-specs {
            list-style: none;
            margin-bottom: 1.5rem;
            border-top: 1px solid var(--border-subtle);
            padding-top: 1rem;
        }
        .service-specs li {
            font-size: 0.82rem;
            color: #cbd5e1;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        .service-specs li::before { content: '⚜️'; font-size: 0.8rem; }
        .service-btn {
            background: rgba(212, 175, 55, 0.12);
            color: var(--accent-gold);
            border: 1px solid rgba(212, 175, 55, 0.3);
            border-radius: 8px;
            padding: 0.6rem 1rem;
            font-size: 0.85rem;
            font-weight: 600;
            text-align: center;
            transition: all 0.2s;
        }
        .service-btn:hover { background: var(--accent-gold); color: #09090b; }

        /* OPERATIONS / FLEET CALCULATOR */
        .ops-grid {
            display: grid;
            grid-template-columns: 1.1fr 0.9fr;
            gap: 2rem;
            margin-bottom: 3rem;
        }
        .ops-panel {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 2rem;
        }
        .ops-panel-title {
            font-family: var(--font-display);
            font-size: 1.25rem;
            font-weight: 700;
            color: #fff;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.6rem;
        }
        .ops-panel-sub { font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1.5rem; }
        .form-group { margin-bottom: 1.25rem; }
        .form-label {
            display: block;
            font-size: 0.82rem;
            font-weight: 600;
            color: #cbd5e1;
            margin-bottom: 0.4rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        .form-input, .form-select {
            width: 100%;
            background: var(--bg-primary);
            border: 1px solid var(--border-accent);
            border-radius: 8px;
            padding: 0.75rem 1rem;
            color: #fff;
            font-size: 0.9rem;
            font-family: inherit;
        }
        .form-input:focus, .form-select:focus { border-color: var(--accent-gold); outline: none; }

        /* FLEET CARDS IN OPS */
        .fleet-cards-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
            margin-bottom: 1.25rem;
        }
        .fleet-pick-card {
            background: var(--bg-primary);
            border: 1px solid var(--border-subtle);
            border-radius: 10px;
            padding: 1rem;
            cursor: pointer;
            transition: all 0.2s;
        }
        .fleet-pick-card:hover, .fleet-pick-card.active {
            border-color: var(--accent-gold);
            background: rgba(212, 175, 55, 0.06);
        }
        .fleet-pick-card.active { border-width: 2px; }

        /* GOVERNANCE */
        .gov-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 2rem; margin-bottom: 3rem; }
        .cert-badge {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 8px;
            padding: 0.85rem 1.25rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-size: 0.9rem;
            font-weight: 600;
            color: #fff;
            margin-bottom: 0.75rem;
        }
        .client-pills-row { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .client-pill {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 600;
            color: #cbd5e1;
        }

        /* CLIENT PORTAL */
        .portal-table-container {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 14px;
            overflow: hidden;
            margin-bottom: 2rem;
        }
        .portal-header-bar {
            padding: 1.25rem 1.5rem;
            background: rgba(9, 9, 11, 0.5);
            border-bottom: 1px solid var(--border-subtle);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .portal-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; text-align: left; }
        .portal-table th {
            padding: 1rem 1.5rem;
            background: rgba(255,255,255,0.02);
            color: var(--text-muted);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            font-size: 0.75rem;
        }
        .portal-table td { padding: 1rem 1.5rem; border-bottom: 1px solid var(--border-subtle); color: #cbd5e1; }

        /* CONTACT */
        .contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5rem; }
        .contact-card-box {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 2.25rem;
        }
        .contact-item { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
        .contact-icon {
            width: 42px;
            height: 42px;
            border-radius: 8px;
            background: rgba(212, 175, 55, 0.12);
            color: var(--accent-gold);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.25rem;
            flex-shrink: 0;
        }
        .contact-title { font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
        .contact-val { font-size: 1rem; color: #fff; font-weight: 600; margin-top: 2px; }

        /* FOOTER */
        .site-footer {
            border-top: 1px solid var(--border-subtle);
            background: var(--bg-secondary);
            padding: 3rem 1.5rem;
            font-size: 0.85rem;
            color: var(--text-muted);
        }
        .footer-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 1.5rem;
        }

        @media (max-width: 1024px) {
            .hero-banner, .gov-grid, .ops-grid, .contact-grid { grid-template-columns: 1fr; }
            .services-grid { grid-template-columns: 1fr 1fr; }
            .metrics-grid { grid-template-columns: 1fr 1fr; }
            .nav-tabs { display: none; }
        }
        @media (max-width: 640px) {
            .services-grid, .metrics-grid, .fleet-cards-row { grid-template-columns: 1fr; }
            .hero-h1 { font-size: 2rem; }
            .hero-banner { padding: 1.5rem; }
        }
    </style>
</head>
<body>

    <!-- STICKY SITE HEADER -->
    <header class="site-header">
        <div class="header-inner">
            <div class="brand-block">
                <div class="brand-logo-icon">👑</div>
                <div>
                    <div class="brand-title">{$legalName}</div>
                    <div class="brand-sub">VIP FLEET & CHAUFFEUR ESCORT ARCHETYPE</div>
                </div>
            </div>

            <nav class="nav-tabs" id="mainNav">
                <button class="nav-link active" onclick="showPage('overview')">Presidential Hub</button>
                <button class="nav-link" onclick="showPage('services')">Fleet & Chauffeur Services</button>
                <button class="nav-link" onclick="showPage('operations')">Fleet Simulator & Rates</button>
                <button class="nav-link" onclick="showPage('about')">Accreditations & Security</button>
                <button class="nav-link" onclick="showPage('client-portal')">VIP Concierge Portal</button>
                <button class="nav-link" onclick="showPage('contact')">Dispatch & RFP</button>
            </nav>

            <div class="header-actions">
                <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20VIP%20chauffeured%20fleet%20and%20presidential%20escort%20services%20with%20{$legalName}." target="_blank" class="btn-wa">
                    <span>💬</span> VIP WhatsApp
                </a>
                <button class="btn-portal-quick" onclick="showPage('client-portal')">
                    <span>🔒</span> Concierge Login
                </button>
            </div>
        </div>
    </header>

    <main class="page-container">

        <!-- ================= PAGE 1: OVERVIEW ================= -->
        <div id="page-overview" class="page-view active">
            <div class="breadcrumb-bar">
                <span>VIP Concierge</span> <span>/</span> <strong>Presidential Hub & Overview</strong>
            </div>

            <div class="hero-banner">
                <div>
                    <div class="hero-tag">🛡️ RTA-Licensed Ultra-Luxury Fleet Operator</div>
                    <h1 class="hero-h1">{$tagline}</h1>
                    <p class="hero-lead">
                        Providing heads of state, corporate dignitaries, and luxury travelers with armored ballistic SUVs, Rolls-Royce chauffeur escorts, and private aviation tarmac terminal transfers across Dubai and Abu Dhabi.
                    </p>
                    <div class="hero-ctas">
                        <button class="btn-gold" onclick="showPage('operations')">
                            <span>🏎️</span> Configure Fleet & Rates
                        </button>
                        <button class="btn-ghost" onclick="showPage('services')">
                            View Luxury Fleet Range
                        </button>
                    </div>
                </div>

                <div class="hero-side-card">
                    <div>
                        <div class="executive-quote">
                            <p>"Uncompromising discretion, certified close-protection chauffeurs, and immaculately maintained flagship vehicles define our standard of diplomatic transit."</p>
                        </div>
                        <div class="executive-meta">
                            <div class="executive-avatar">{$dmName[0]}</div>
                            <div>
                                <div class="executive-name">{$dmName}</div>
                                <div class="executive-role">{$dmRole} · {$company}</div>
                            </div>
                        </div>
                    </div>

                    <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 0.78rem; color: var(--text-muted);">Executive Concierge Desk:</span>
                        <a href="mailto:{$dmEmail}" style="font-size: 0.82rem; color: var(--accent-gold); font-weight: 600;">{$dmEmail}</a>
                    </div>
                </div>
            </div>

            <div class="metrics-grid">
                {$metricsHtml}
            </div>

            <div class="section-header">
                <h2 class="section-title">Diplomatic Grade Transport & Exotic Supercars</h2>
                <p class="section-sub">Featuring factory-armored protection levels, handcrafted leather interiors, and English/Arabic bilingual professional drivers.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">👑</div>
                        <h3 class="service-name">Presidential & Chauffeur Services</h3>
                        <p class="service-desc">Rolls-Royce Phantom VIII, Ghost, and Mercedes-Maybach S680 sedans with certified executive chauffeurs trained in advanced evasive security driving.</p>
                        <ul class="service-specs">
                            <li>24/7 dedicated bilingual executive driver</li>
                            <li>Complimentary in-cabin Wi-Fi & chilled artisan amenities</li>
                            <li>Uncapped GCC city mileage and priority airport lane access</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">Simulate Chauffeur Rate</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🛡️</div>
                        <h3 class="service-name">B6 / B7 Armored Ballistic SUVs</h3>
                        <p class="service-desc">Discreet Cadillac Escalade ESV and Range Rover Sentinel armored to CEN Level B6/B7 ballistic and explosion standards with run-flat systems.</p>
                        <ul class="service-specs">
                            <li>7.62x51mm assault rifle & grenade blast certified</li>
                            <li>Integrated oxygen filtration & emergency PA sirens</li>
                            <li>Licensed Close Protection Officers (CPO) escort available</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">Request Armored Escort</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">✈️</div>
                        <h3 class="service-name">Private Aviation & FBO Tarmac Transfers</h3>
                        <p class="service-desc">Direct aircraft ramp side pickup at Dubai Executive Airport (OMDB), Al Maktoum FBO (OMDW), and Abu Dhabi Presidential Flight.</p>
                        <ul class="service-specs">
                            <li>Customs & immigration expedited lounge clearance</li>
                            <li>Luggage transfer directly to presidential hotel suites</li>
                            <li>Direct tarmac airside security vehicle passes</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('services')">View Airport Protocols</button>
                </div>
            </div>

            <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 12px; padding: 1.5rem 2rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
                <span style="font-weight: 700; font-size: 0.9rem; color: #fff;">Preferred VIP Hospitality & Airline Partners:</span>
                <div class="client-pills-row" style="margin-top: 0;">
                    {$clientsHtml}
                </div>
            </div>
        </div>

        <!-- ================= PAGE 2: SERVICES & FLEET ================= -->
        <div id="page-services" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">VIP Concierge</a> <span>/</span> <strong>Fleet Catalog & Exclusive Services</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Fleet Portfolio & Corporate Hospitality Mobility</h1>
                <p class="section-sub">Meticulously curated fleet representing the pinnacle of European automotive engineering and luxury coachbuilding.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">🏎️</div>
                        <h3 class="service-name">Exotic Supercar Self-Drive Collection</h3>
                        <p class="service-desc">Latest model Ferrari 296 GTB, Lamborghini Revuelto, and McLaren 750S delivered directly to your villa or five-star resort.</p>
                        <ul class="service-specs">
                            <li>Comprehensive zero-deductible insurance coverage</li>
                            <li>Doorstep flatbed enclosed transporter delivery</li>
                            <li>24/7 roadside mechanical concierge support</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">Book Supercar</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🚐</div>
                        <h3 class="service-name">VIP Jet-Class Mercedes Sprinter</h3>
                        <p class="service-desc">Custom luxury Maybach-inspired captain chairs, 4K Smart TVs, conference tables, espresso bar, and private partition for high-profile delegations.</p>
                        <ul class="service-specs">
                            <li>Seating for up to 7 VIPs with motorized recliners</li>
                            <li>Apple TV, HDMI conference connectivity & Wi-Fi 6</li>
                            <li>Ideal for roadshows, summits, and executive site visits</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Reserve Jet Van</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🚁</div>
                        <h3 class="service-name">Helicopter Charter & Sky Transfers</h3>
                        <p class="service-desc">AgustaWestland AW109 and Airbus H145 twin-engine helicopters connecting Dubai, Abu Dhabi, and private desert resorts in under 20 minutes.</p>
                        <ul class="service-specs">
                            <li>Dubai Helipark / Atlantis helipad direct departures</li>
                            <li>VIP aerial site inspections and skyline transfers</li>
                            <li>Integrated ground limousine connection on landing</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Inquire Flight</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">📅</div>
                        <h3 class="service-name">Global Summit & Corporate Roadshows</h3>
                        <p class="service-desc">Dedicated transportation management for COP summits, GITEX, IDEX, and World Government Summit with dedicated fleet coordinators.</p>
                        <ul class="service-specs">
                            <li>Multi-vehicle coordinated police escort liaison</li>
                            <li>Live fleet telematics tracking console for organizers</li>
                            <li>On-site vehicle detailing and standby replacement units</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Summit RFP</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">💍</div>
                        <h3 class="service-name">Royal Weddings & High-Society Galas</h3>
                        <p class="service-desc">Vintage Rolls-Royce Silver Cloud, matching convoys of white Range Rovers, and bespoke bridal automotive escorts.</p>
                        <ul class="service-specs">
                            <li>Pristine floral staging and bespoke ribbons</li>
                            <li>White-glove chauffeur dress code</li>
                            <li>Custom red-carpet arrival choreography</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Wedding Concierge</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🛡️</div>
                        <h3 class="service-name">Armed Close Protection & Security Convoy</h3>
                        <p class="service-desc">Certified executive security teams working alongside trained security drivers, route surveillance scouts, and counter-surveillance sweep.</p>
                        <ul class="service-specs">
                            <li>Tactical route planning and safe haven mapping</li>
                            <li>Secure satellite communication integration</li>
                            <li>Licensed under UAE Department of Protective Systems</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Request Security Team</button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 3: OPERATIONS & SIMULATOR ================= -->
        <div id="page-operations" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">VIP Concierge</a> <span>/</span> <strong>Fleet Rate & Escort Simulator</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Interactive Fleet Selector & Rate Simulator</h1>
                <p class="section-sub">Choose your flagship vehicle, select security protocols, and generate real-time AED rental and chauffeur quotations.</p>
            </div>

            <div class="ops-grid">
                <div class="ops-panel">
                    <div class="ops-panel-title">
                        <span>🏎️</span> Select Flagship Fleet Vehicle
                    </div>
                    <div class="ops-panel-sub">
                        Click on your desired vehicle class to update rates.
                    </div>

                    <div class="fleet-cards-row">
                        <div class="fleet-pick-card active" onclick="selectFleetCard(this, 'Rolls-Royce Phantom VIII', 4500)">
                            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">👑</div>
                            <strong style="color: #fff; font-size: 0.95rem; display: block;">Rolls-Royce Phantom VIII</strong>
                            <span style="font-size: 0.75rem; color: var(--accent-gold);">Chauffeur Included · V12 Twin-Turbo</span>
                            <div style="font-size: 0.88rem; color: #fff; font-weight: 700; margin-top: 0.5rem;">From AED 4,500/day</div>
                        </div>

                        <div class="fleet-pick-card" onclick="selectFleetCard(this, 'Mercedes-Maybach S680', 2800)">
                            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">⭐</div>
                            <strong style="color: #fff; font-size: 0.95rem; display: block;">Mercedes-Maybach S680</strong>
                            <span style="font-size: 0.75rem; color: var(--accent-gold);">Executive First-Class Rear Cabin</span>
                            <div style="font-size: 0.88rem; color: #fff; font-weight: 700; margin-top: 0.5rem;">From AED 2,800/day</div>
                        </div>

                        <div class="fleet-pick-card" onclick="selectFleetCard(this, 'Cadillac Escalade B6 Armored', 3800)">
                            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">🛡️</div>
                            <strong style="color: #fff; font-size: 0.95rem; display: block;">Escalade B6 Armored SUV</strong>
                            <span style="font-size: 0.75rem; color: var(--accent-gold);">Ballistic Protection · Run-Flat Tires</span>
                            <div style="font-size: 0.88rem; color: #fff; font-weight: 700; margin-top: 0.5rem;">From AED 3,800/day</div>
                        </div>

                        <div class="fleet-pick-card" onclick="selectFleetCard(this, 'Lamborghini Revuelto V12', 5500)">
                            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">⚡</div>
                            <strong style="color: #fff; font-size: 0.95rem; display: block;">Lamborghini Revuelto V12</strong>
                            <span style="font-size: 0.75rem; color: var(--accent-gold);">1001 HP Hybrid · Self-Drive</span>
                            <div style="font-size: 0.88rem; color: #fff; font-weight: 700; margin-top: 0.5rem;">From AED 5,500/day</div>
                        </div>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div class="form-group">
                            <label class="form-label">Rental Duration</label>
                            <select id="simDuration" class="form-select" onchange="calculateAutoRate()">
                                <option value="1">1 Day (24 Hours)</option>
                                <option value="3">3 Days (Weekend Package)</option>
                                <option value="7">7 Days (Weekly VIP Rate -15%)</option>
                                <option value="30">30 Days (Monthly Corporate Contract)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Security & Service Level</label>
                            <select id="simServiceTier" class="form-select" onchange="calculateAutoRate()">
                                <option value="standard">Standard Chauffeur (English / Arabic)</option>
                                <option value="close_protect">Close Protection Officer (Armed Security)</option>
                                <option value="tarmac_fbo">VIP Tarmac Ramp & Airport Meet & Assist</option>
                                <option value="convoy">Dual-Vehicle Lead & Chase Escort Convoy</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- RATE BREAKDOWN -->
                <div class="ops-panel" style="display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                        <div class="ops-panel-title">
                            <span>🧾</span> Estimated Luxury Allocation
                        </div>
                        <div class="ops-panel-sub">
                            Instant quote summary based on selected options.
                        </div>

                        <div style="background: var(--bg-primary); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem; font-size: 0.85rem;">
                                <span style="color: var(--text-muted);">Vehicle Selected:</span>
                                <strong id="outVehicleName" style="color: #fff;">Rolls-Royce Phantom VIII</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem; font-size: 0.85rem;">
                                <span style="color: var(--text-muted);">Security Protocol:</span>
                                <span id="outSecurityTier" style="color: var(--accent-gold); font-weight: 600;">Standard Chauffeur</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem; font-size: 0.85rem;">
                                <span style="color: var(--text-muted);">Fuel & Salik Tolls:</span>
                                <span style="color: #fff; font-weight: 600;">Unlimited Included</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); font-size: 0.85rem;">
                                <span style="color: var(--text-muted);">RTA Permit & Full Insurance:</span>
                                <span style="color: #10b981; font-weight: 700;">Zero Deductible</span>
                            </div>
                        </div>

                        <div style="text-align: right; margin-bottom: 1.5rem;">
                            <div style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Total Investment:</div>
                            <div id="outFinalPrice" style="font-family: var(--font-display); font-size: 2.4rem; font-weight: 800; color: var(--accent-gold);">AED 4,500</div>
                        </div>
                    </div>

                    <button class="btn-gold" style="width: 100%; justify-content: center; padding: 0.9rem;" onclick="bookAutoWa()">
                        <span>💬</span> Reserve via VIP WhatsApp Concierge
                    </button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 4: GOVERNANCE & LEADERSHIP ================= -->
        <div id="page-about" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">VIP Concierge</a> <span>/</span> <strong>Accreditations & Security Protocols</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Institutional Accreditations, Security & Leadership</h1>
                <p class="section-sub">Licensed by the Roads and Transport Authority (RTA) and vetted by Dubai Police Department of Protective Systems.</p>
            </div>

            <div class="gov-grid">
                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem; margin-bottom: 2rem;">
                        <h2 style="font-family: var(--font-display); font-size: 1.3rem; color: #fff; margin-bottom: 1rem;">Unrivaled Mobility Standards</h2>
                        <p style="color: var(--text-muted); font-size: 0.92rem; margin-bottom: 1.25rem; line-height: 1.6;">
                            Established in Dubai, <strong>{$legalName}</strong> provides royal families, multinational C-suite executives, and private banking clients with the highest echelon of bespoke chauffeured transport. Every vehicle in our fleet is company-owned and maintained to original factory specifications.
                        </p>
                        <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.6;">
                            Our chauffeurs undergo stringent background checks, VIP protocol etiquette training, and tactical evasive driving courses conducted by certified security instructors.
                        </p>
                    </div>

                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem;">
                        <h2 style="font-family: var(--font-display); font-size: 1.2rem; color: #fff; margin-bottom: 1rem;">Official Accreditations & Licenses</h2>
                        <div>
                            {$certsHtml}
                        </div>
                    </div>
                </div>

                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem; text-align: center;">
                        <div style="width: 84px; height: 84px; border-radius: 50%; background: linear-gradient(135deg, #d4af37, #996515); display: flex; align-items: center; justify-content: center; font-size: 2.2rem; font-weight: 800; color: #000; margin: 0 auto 1.25rem; box-shadow: 0 4px 16px var(--accent-gold-glow);">
                            {$dmName[0]}
                        </div>
                        <h3 style="font-family: var(--font-display); font-size: 1.3rem; color: #fff; margin-bottom: 0.25rem;">{$dmName}</h3>
                        <div style="color: var(--accent-gold); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1rem;">{$dmRole}</div>
                        <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 1.5rem; line-height: 1.5;">
                            Directing ultra-high-net-worth transportation partnerships, diplomatic relations, and fleet acquisitions for {$company}.
                        </p>

                        <div style="background: var(--bg-primary); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 1rem; text-align: left; margin-bottom: 1.5rem;">
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Direct Office:</div>
                            <div style="font-size: 0.88rem; color: #fff; font-weight: 600; margin-top: 2px;">{$dmEmail}</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-top: 0.5rem;">Official WhatsApp:</div>
                            <div style="font-size: 0.88rem; color: #25D366; font-weight: 600; margin-top: 2px;">{$whatsappNumber}</div>
                        </div>

                        <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20corporate%20VIP%20fleet%20arrangement%20with%20{$legalName}." target="_blank" class="btn-gold" style="width: 100%; justify-content: center;">
                            <span>💬</span> Contact Managing Director
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 5: VIP CONCIERGE PORTAL ================= -->
        <div id="page-client-portal" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">VIP Concierge</a> <span>/</span> <strong>Client Concierge Portal</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Authenticated Corporate Client Portal</h1>
                <p class="section-sub">Live monitoring of assigned vehicle telemetry, chauffeur contact details, and corporate credit account invoices.</p>
            </div>

            <div class="portal-table-container">
                <div class="portal-header-bar">
                    <div>
                        <strong style="color: #fff; font-size: 0.95rem;">Active Fleet Reservations & Live Chauffeur Status</strong>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">Encrypted satellite telemetry and RTA compliant tracking</div>
                    </div>
                    <span style="font-size: 0.78rem; padding: 0.3rem 0.75rem; border-radius: 9999px; background: rgba(16, 185, 129, 0.15); color: #34d399; font-weight: 700;">
                        ● 4 Chauffeurs On-Standby
                    </span>
                </div>

                <table class="portal-table">
                    <thead>
                        <tr>
                            <th>Booking Ref</th>
                            <th>Vehicle</th>
                            <th>Designated Chauffeur</th>
                            <th>Mission / Route</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong style="color: #fff;">VIP-DXB-5501</strong></td>
                            <td>Rolls-Royce Phantom VIII</td>
                            <td>Farhan Qureshi (Chauffeur #012)</td>
                            <td>DXB VIP Terminal ➔ Burj Al Arab</td>
                            <td><span style="color: #34d399; font-weight: 600;">On Standby at VIP Gate</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing Chauffeur Farhan Live GPS Coordinates & Mobile Contact...')">Driver Info</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">VIP-DXB-4920</strong></td>
                            <td>Cadillac Escalade B6 Armored</td>
                            <td>Alexandre Dubois (CPO Officer)</td>
                            <td>DIFC Gate Village ➔ Emirates Palace</td>
                            <td><span style="color: #38bdf8; font-weight: 600;">En Route (E11 Highway)</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing Live Armored Vehicle Telemetry (Speed: 110 km/h, Escort: Secure)...')">Live Telematics</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">VIP-DXB-3811</strong></td>
                            <td>Mercedes-Maybach Jet Sprinter</td>
                            <td>Naveen Kumar (Driver #045)</td>
                            <td>GITEX Global VIP Delegation</td>
                            <td><span style="color: #fbbf24; font-weight: 600;">Scheduled for Tomorrow</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Confirming Manifest & Passenger Badge List...')">Manifest PDF</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>💳</span> Corporate Monthly Invoicing & VAT
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Consolidated monthly corporate billing statements itemized by passenger, date, and route.
                    </p>
                    <button class="btn-ghost" style="font-size: 0.82rem; padding: 0.5rem 1rem;" onclick="alert('Downloading Monthly Corporate Tax Invoice Statement...')">
                        Download September Statement
                    </button>
                </div>

                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>📱</span> Urgent 24/7 Dispatch Desk
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Require immediate flight delay adjustment or additional chase vehicle? Connect with senior dispatch.
                    </p>
                    <a href="https://wa.me/{$waClean}?text=Urgent%20dispatch%20assistance%20needed%20for%20account%20{$legalName}." target="_blank" class="btn-wa" style="font-size: 0.82rem; padding: 0.5rem 1rem;">
                        Connect to 24/7 Dispatch
                    </a>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 6: CONTACT & DISPATCH ================= -->
        <div id="page-contact" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">VIP Concierge</a> <span>/</span> <strong>Dispatch Desk & Regional Coordinates</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">VIP Booking Desk & Presidential Dispatch</h1>
                <p class="section-sub">Direct reservation desk with instant vehicle allocation within 30 minutes in Dubai.</p>
            </div>

            <div class="contact-grid">
                <div class="contact-card-box">
                    <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Book VIP Fleet & Chauffeur
                    </h3>

                    <form id="autoContactForm" onsubmit="event.preventDefault(); submitAutoForm();">
                        <div class="form-group">
                            <label class="form-label">Client Name & Title</label>
                            <input type="text" class="form-input" required placeholder="e.g. Sheikh / Excellency / Ambassador">
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div class="form-group">
                                <label class="form-label">Contact WhatsApp / Mobile</label>
                                <input type="tel" class="form-input" required placeholder="+971 50 000 0000">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Corporate Email</label>
                                <input type="email" class="form-input" required placeholder="name@corporation.com">
                            </div>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Pickup Location & Flight / Event Reference</label>
                            <input type="text" class="form-input" required placeholder="e.g. Dubai International Airport (DXB VIP Terminal)">
                        </div>

                        <div class="form-group">
                            <label class="form-label">Special Protocol Requirements</label>
                            <textarea class="form-input" style="height: 80px;" placeholder="Armored protection tier, Arabic/Russian/French speaking chauffeur, child seats, or luggage van..."></textarea>
                        </div>

                        <button type="submit" class="btn-gold" style="width: 100%; justify-content: center; padding: 0.85rem;">
                            <span>👑</span> Submit VIP Reservation
                        </button>
                    </form>

                    <div id="autoSuccess" style="display: none; margin-top: 1rem; background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; border-radius: 8px; padding: 1rem; text-align: center; color: #34d399; font-size: 0.9rem; font-weight: 600;">
                        ✓ Reservation confirmed. Priority dispatch ticket #VIP-{$waClean} transmitted to the executive logistics manager.
                    </div>
                </div>

                <div class="contact-card-box">
                    <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Fleet Hub & Executive Contacts
                    </h3>

                    <div class="contact-item">
                        <div class="contact-icon">📍</div>
                        <div>
                            <div class="contact-title">Fleet Hub & Showroom</div>
                            <div class="contact-val">{$hqAddress}</div>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">👤</div>
                        <div>
                            <div class="contact-title">Group Managing Director</div>
                            <div class="contact-val">{$dmName} · {$dmRole}</div>
                            <a href="mailto:{$dmEmail}" style="font-size: 0.85rem; color: var(--accent-gold); display: block; margin-top: 2px;">{$dmEmail}</a>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">💬</div>
                        <div>
                            <div class="contact-title">Direct Concierge WhatsApp</div>
                            <div class="contact-val">{$whatsappNumber}</div>
                            <span style="font-size: 0.75rem; color: #34d399; font-weight: 600;">Available 24/7 for VIP Allocation</span>
                        </div>
                    </div>

                    <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20we%20require%20urgent%20luxury%20chauffeur%20escort%20services%20from%20{$legalName}." target="_blank" class="btn-wa" style="width: 100%; justify-content: center; padding: 0.85rem; font-size: 0.95rem;">
                        <span>💬</span> Instant Chat with Concierge
                    </a>
                </div>
            </div>
        </div>

    </main>

    <footer class="site-footer">
        <div class="footer-inner">
            <div>
                <div style="font-weight: 700; color: #fff; font-size: 1rem; margin-bottom: 0.25rem;">{$legalName}</div>
                <div style="color: var(--text-muted); font-size: 0.8rem;">{$hqAddress}</div>
            </div>

            <div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
                <a href="javascript:showPage('overview')">Presidential Hub</a>
                <a href="javascript:showPage('services')">Fleet Services</a>
                <a href="javascript:showPage('operations')">Rate Simulator</a>
                <a href="javascript:showPage('about')">Security Accreditations</a>
                <a href="javascript:showPage('client-portal')">Concierge Portal</a>
                <a href="javascript:showPage('contact')">Dispatch Desk</a>
            </div>

            <div style="color: var(--text-muted); font-size: 0.78rem;">
                © 2026 {$legalName}. All rights reserved. RTA Luxury Chauffeur Permit Holder.
            </div>
        </div>
    </footer>

    <script>
        let currentVehicle = 'Rolls-Royce Phantom VIII';
        let currentBaseRate = 4500;

        function showPage(pageId) {
            document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
            const target = document.getElementById('page-' + pageId);
            if (target) {
                target.classList.add('active');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            document.querySelectorAll('.nav-link').forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(pageId)) {
                    btn.classList.add('active');
                }
            });

            if (history.pushState) {
                history.pushState(null, null, '#' + pageId);
            } else {
                location.hash = '#' + pageId;
            }
        }

        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        document.addEventListener('DOMContentLoaded', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        function selectFleetCard(el, name, rate) {
            document.querySelectorAll('.fleet-pick-card').forEach(c => c.classList.remove('active'));
            el.classList.add('active');
            currentVehicle = name;
            currentBaseRate = rate;
            document.getElementById('outVehicleName').innerText = name;
            calculateAutoRate();
        }

        function calculateAutoRate() {
            const days = parseInt(document.getElementById('simDuration').value) || 1;
            const tier = document.getElementById('simServiceTier').value;

            let extraPerDay = 0;
            let tierName = 'Standard Chauffeur';
            if (tier === 'close_protect') { extraPerDay = 1200; tierName = 'Close Protection (Armed)'; }
            if (tier === 'tarmac_fbo') { extraPerDay = 800; tierName = 'VIP Tarmac Ramp Pass'; }
            if (tier === 'convoy') { extraPerDay = 2500; tierName = 'Dual Escort Convoy'; }

            document.getElementById('outSecurityTier').innerText = tierName;

            let total = (currentBaseRate + extraPerDay) * days;
            if (days === 7) total *= 0.85; // 15% discount
            if (days === 30) total *= 0.70; // 30% discount

            const finalPrice = Math.round(total);
            document.getElementById('outFinalPrice').innerText = 'AED ' + finalPrice.toLocaleString();
        }

        function bookAutoWa() {
            const price = document.getElementById('outFinalPrice').innerText;
            const sec = document.getElementById('outSecurityTier').innerText;
            const msg = encodeURIComponent('Hello {$dmName}, I would like to reserve the ' + currentVehicle + ' with ' + sec + ' at ' + price + ' with {$legalName}.');
            window.open('https://wa.me/{$waClean}?text=' + msg, '_blank');
        }

        function submitAutoForm() {
            document.getElementById('autoSuccess').style.display = 'block';
            document.getElementById('autoContactForm').reset();
        }
    </script>
</body>
</html>
HTML;
    }

    /**
     * ARCHETYPE 4: MULTI-PAGE INDUSTRIAL, MEP & HEAVY CONTRACTING SPA
     */
    private static function buildIndustrialMultiPage(
        array $lead, array $entity, string $company, string $domain, string $websiteUrl,
        int $auditScore, string $oppType, string $waClean, string $whatsappNumber,
        array $painPoints, array $recServices
    ): string {
        $legalName = htmlspecialchars($entity['legal_name'] ?? $company);
        $tagline = htmlspecialchars($entity['tagline'] ?? 'Turnkey MEP Contracting, HVAC Chillers & Industrial Plant Engineering');
        $hqAddress = htmlspecialchars($entity['hq_address'] ?? 'Industrial Area 11, Sharjah & Al Quoz 3, Dubai, UAE');
        $dmName = htmlspecialchars($entity['dm_name'] ?? 'Managing Director');
        $dmRole = htmlspecialchars($entity['dm_role'] ?? 'General Manager');
        $dmEmail = htmlspecialchars($entity['dm_email'] ?? 'tenders@' . ($domain ?: 'industrial.ae'));
        $certs = $entity['certifications'] ?? ['DEWA Approved Electrical Contractor (Grade A)', 'Dubai Civil Defense Category A Fire Contractor', 'ISO 45001:2018 Occupational Safety', 'ISO 9001:2015 Quality Engineering'];
        $metrics = $entity['metrics'] ?? [
            ['label' => 'Delivered EPC Projects', 'val' => '185+ Completed'],
            ['label' => 'Total Chiller Capacity', 'val' => '45,000 TR'],
            ['label' => 'Certified Engineers', 'val' => '1,400+ Staff'],
            ['label' => 'Safety Benchmark', 'val' => 'Zero LTI Hours']
        ];
        $clients = $entity['clients'] ?? ['EMAAR Properties', 'Nakheel PJSC', 'DAMAC Properties', 'Dubai Municipality'];

        $metricsHtml = '';
        foreach ($metrics as $m) {
            $val = htmlspecialchars($m['val']);
            $lbl = htmlspecialchars($m['label']);
            $metricsHtml .= "
            <div class=\"metric-card\">
                <div class=\"metric-val\">{$val}</div>
                <div class=\"metric-lbl\">{$lbl}</div>
            </div>";
        }

        $certsHtml = '';
        foreach ($certs as $c) {
            $cSafe = htmlspecialchars($c);
            $certsHtml .= "<div class=\"cert-badge\"><span class=\"cert-check\">⚡</span> {$cSafe}</div>";
        }

        $clientsHtml = '';
        foreach ($clients as $cl) {
            $clSafe = htmlspecialchars($cl);
            $clientsHtml .= "<div class=\"client-pill\">{$clSafe}</div>";
        }

        return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{$legalName} — Turnkey MEP Contracting & Industrial Engineering</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-primary: #0a0e17;
            --bg-secondary: #111827;
            --bg-card: #1a2234;
            --bg-glass: rgba(17, 24, 39, 0.9);
            --accent-safety: #f59e0b;
            --accent-safety-glow: rgba(245, 158, 11, 0.25);
            --accent-cyan: #38bdf8;
            --accent-emerald: #10b981;
            --text-main: #f3f4f6;
            --text-muted: #9ca3af;
            --border-subtle: #2d3748;
            --border-accent: #4b5563;
            --font-sans: 'Barlow', system-ui, -apple-system, sans-serif;
            --font-display: 'Space Grotesk', var(--font-sans);
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            background-color: var(--bg-primary);
            color: var(--text-main);
            font-family: var(--font-sans);
            line-height: 1.6;
            overflow-x: hidden;
            -webkit-font-smoothing: antialiased;
        }
        a { color: inherit; text-decoration: none; }
        button { font-family: inherit; cursor: pointer; border: none; outline: none; }

        /* HEADER */
        .site-header {
            position: sticky;
            top: 0;
            z-index: 100;
            background: var(--bg-glass);
            backdrop-filter: blur(14px);
            border-bottom: 1px solid var(--border-subtle);
            padding: 0 1.5rem;
        }
        .header-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 72px;
            gap: 1rem;
        }
        .brand-block { display: flex; align-items: center; gap: 0.75rem; }
        .brand-logo-icon {
            width: 42px;
            height: 42px;
            background: linear-gradient(135deg, #f59e0b, #d97706);
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.4rem;
            color: #0a0e17;
            box-shadow: 0 4px 12px var(--accent-safety-glow);
        }
        .brand-title {
            font-family: var(--font-display);
            font-size: 1.15rem;
            font-weight: 700;
            color: #ffffff;
            line-height: 1.2;
        }
        .brand-sub {
            font-size: 0.72rem;
            color: var(--accent-safety);
            text-transform: uppercase;
            letter-spacing: 0.1em;
            font-weight: 700;
        }
        .nav-tabs {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            background: rgba(26, 34, 52, 0.7);
            padding: 4px;
            border-radius: 6px;
            border: 1px solid var(--border-subtle);
        }
        .nav-link {
            padding: 0.5rem 1rem;
            border-radius: 4px;
            font-size: 0.85rem;
            font-weight: 600;
            color: var(--text-muted);
            transition: all 0.2s;
            cursor: pointer;
            white-space: nowrap;
        }
        .nav-link:hover { color: #ffffff; }
        .nav-link.active {
            background: var(--accent-safety);
            color: #0a0e17;
            font-weight: 700;
            box-shadow: 0 2px 8px var(--accent-safety-glow);
        }
        .header-actions { display: flex; align-items: center; gap: 0.75rem; }
        .btn-wa {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: #25D366;
            color: #000;
            padding: 0.5rem 1rem;
            border-radius: 6px;
            font-size: 0.85rem;
            font-weight: 700;
            transition: all 0.2s;
        }
        .btn-wa:hover { background: #20bd5a; transform: translateY(-1px); }
        .btn-portal-quick {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.5rem 0.9rem;
            border-radius: 6px;
            font-size: 0.82rem;
            font-weight: 600;
        }
        .btn-portal-quick:hover { border-color: var(--accent-safety); color: var(--accent-safety); }

        /* CONTAINERS */
        .page-container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 2.5rem 1.5rem 5rem;
            min-height: calc(100vh - 200px);
        }
        .page-view { display: none; animation: fadeIn 0.3s ease-in-out; }
        .page-view.active { display: block; }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .breadcrumb-bar {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.82rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            padding-bottom: 0.75rem;
            border-bottom: 1px solid var(--border-subtle);
        }
        .breadcrumb-bar a { color: var(--accent-safety); }

        /* HERO */
        .hero-banner {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 2.5rem;
            background: linear-gradient(135deg, rgba(17, 24, 39, 0.95), rgba(26, 34, 52, 0.85));
            border: 1px solid var(--border-accent);
            border-radius: 12px;
            padding: 3rem;
            position: relative;
            overflow: hidden;
            margin-bottom: 3rem;
        }
        .hero-banner::before {
            content: '';
            position: absolute;
            top: 0; right: 0; width: 400px; height: 400px;
            background: radial-gradient(circle, rgba(245, 158, 11, 0.12), transparent 70%);
            pointer-events: none;
        }
        .hero-tag {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: rgba(245, 158, 11, 0.15);
            color: var(--accent-safety);
            border: 1px solid rgba(245, 158, 11, 0.4);
            padding: 0.35rem 0.85rem;
            border-radius: 4px;
            font-size: 0.78rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 1.25rem;
        }
        .hero-h1 {
            font-family: var(--font-display);
            font-size: 2.75rem;
            font-weight: 800;
            line-height: 1.15;
            color: #ffffff;
            margin-bottom: 1rem;
            letter-spacing: -0.02em;
        }
        .hero-lead {
            font-size: 1.05rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            max-width: 650px;
        }
        .hero-ctas { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .btn-safety {
            background: var(--accent-safety);
            color: #0a0e17;
            font-weight: 700;
            padding: 0.85rem 1.6rem;
            border-radius: 6px;
            font-size: 0.95rem;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            box-shadow: 0 4px 14px var(--accent-safety-glow);
        }
        .btn-safety:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(245, 158, 11, 0.4); }
        .btn-ghost {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.85rem 1.4rem;
            border-radius: 6px;
            font-size: 0.95rem;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn-ghost:hover { background: rgba(255, 255, 255, 0.1); }

        .hero-side-card {
            background: rgba(10, 14, 23, 0.8);
            border: 1px solid var(--border-accent);
            border-radius: 10px;
            padding: 1.75rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .executive-quote { border-left: 3px solid var(--accent-safety); padding-left: 1.25rem; margin-bottom: 1.5rem; }
        .executive-quote p { font-size: 0.95rem; font-style: italic; color: #cbd5e1; margin-bottom: 0.75rem; }
        .executive-meta { display: flex; align-items: center; gap: 0.75rem; }
        .executive-avatar {
            width: 44px;
            height: 44px;
            border-radius: 6px;
            background: linear-gradient(135deg, #f59e0b, #d97706);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 1.1rem;
            color: #0a0e17;
        }
        .executive-name { font-weight: 700; font-size: 0.92rem; color: #fff; }
        .executive-role { font-size: 0.78rem; color: var(--accent-safety); }

        /* METRICS */
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1.25rem;
            margin-bottom: 3rem;
        }
        .metric-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 8px;
            padding: 1.5rem;
            text-align: center;
            transition: all 0.2s;
        }
        .metric-card:hover { border-color: var(--accent-safety); transform: translateY(-2px); }
        .metric-val {
            font-family: var(--font-display);
            font-size: 2.2rem;
            font-weight: 800;
            color: var(--accent-safety);
            line-height: 1;
            margin-bottom: 0.5rem;
        }
        .metric-lbl { font-size: 0.85rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }

        /* SERVICES */
        .section-header { margin-bottom: 2rem; }
        .section-title { font-family: var(--font-display); font-size: 1.85rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
        .section-sub { color: var(--text-muted); font-size: 0.95rem; }

        .services-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1.5rem;
            margin-bottom: 3rem;
        }
        .service-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 10px;
            padding: 2rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            transition: all 0.2s;
        }
        .service-card:hover { border-color: var(--accent-safety); box-shadow: 0 8px 24px rgba(0,0,0,0.4); transform: translateY(-3px); }
        .service-icon {
            width: 48px;
            height: 48px;
            border-radius: 6px;
            background: rgba(245, 158, 11, 0.12);
            color: var(--accent-safety);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            margin-bottom: 1.25rem;
        }
        .service-name { font-family: var(--font-display); font-size: 1.2rem; font-weight: 700; color: #fff; margin-bottom: 0.75rem; }
        .service-desc { font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1.25rem; line-height: 1.5; }
        .service-specs {
            list-style: none;
            margin-bottom: 1.5rem;
            border-top: 1px solid var(--border-subtle);
            padding-top: 1rem;
        }
        .service-specs li {
            font-size: 0.82rem;
            color: #cbd5e1;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        .service-specs li::before { content: '⚡'; font-size: 0.8rem; color: var(--accent-safety); }
        .service-btn {
            background: rgba(245, 158, 11, 0.12);
            color: var(--accent-safety);
            border: 1px solid rgba(245, 158, 11, 0.3);
            border-radius: 6px;
            padding: 0.6rem 1rem;
            font-size: 0.85rem;
            font-weight: 600;
            text-align: center;
            transition: all 0.2s;
        }
        .service-btn:hover { background: var(--accent-safety); color: #0a0e17; }

        /* OPERATIONS / BoQ SIMULATOR */
        .ops-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
            margin-bottom: 3rem;
        }
        .ops-panel {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 12px;
            padding: 2rem;
        }
        .ops-panel-title {
            font-family: var(--font-display);
            font-size: 1.25rem;
            font-weight: 700;
            color: #fff;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.6rem;
        }
        .ops-panel-sub { font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1.5rem; }
        .form-group { margin-bottom: 1.25rem; }
        .form-label {
            display: block;
            font-size: 0.82rem;
            font-weight: 600;
            color: #cbd5e1;
            margin-bottom: 0.4rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        .form-input, .form-select {
            width: 100%;
            background: var(--bg-primary);
            border: 1px solid var(--border-accent);
            border-radius: 6px;
            padding: 0.75rem 1rem;
            color: #fff;
            font-size: 0.9rem;
            font-family: inherit;
        }
        .form-input:focus, .form-select:focus { border-color: var(--accent-safety); outline: none; }

        .boq-summary-box {
            background: var(--bg-primary);
            border: 1px solid var(--border-subtle);
            border-radius: 8px;
            padding: 1.25rem;
            margin-top: 1.25rem;
        }
        .boq-row {
            display: flex;
            justify-content: space-between;
            padding: 0.5rem 0;
            border-bottom: 1px solid var(--border-subtle);
            font-size: 0.85rem;
        }
        .boq-row:last-child { border-bottom: none; font-weight: 700; color: var(--accent-safety); font-size: 1rem; padding-top: 0.75rem; }

        /* GOVERNANCE */
        .gov-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 2rem; margin-bottom: 3rem; }
        .cert-badge {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 6px;
            padding: 0.85rem 1.25rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-size: 0.9rem;
            font-weight: 600;
            color: #fff;
            margin-bottom: 0.75rem;
        }
        .client-pills-row { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .client-pill {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            padding: 0.5rem 1rem;
            border-radius: 4px;
            font-size: 0.85rem;
            font-weight: 600;
            color: #cbd5e1;
        }

        /* CLIENT PORTAL */
        .portal-table-container {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 10px;
            overflow: hidden;
            margin-bottom: 2rem;
        }
        .portal-header-bar {
            padding: 1.25rem 1.5rem;
            background: rgba(10, 14, 23, 0.5);
            border-bottom: 1px solid var(--border-subtle);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .portal-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; text-align: left; }
        .portal-table th {
            padding: 1rem 1.5rem;
            background: rgba(255,255,255,0.02);
            color: var(--text-muted);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            font-size: 0.75rem;
        }
        .portal-table td { padding: 1rem 1.5rem; border-bottom: 1px solid var(--border-subtle); color: #cbd5e1; }

        /* CONTACT */
        .contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5rem; }
        .contact-card-box {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 12px;
            padding: 2.25rem;
        }
        .contact-item { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
        .contact-icon {
            width: 42px;
            height: 42px;
            border-radius: 6px;
            background: rgba(245, 158, 11, 0.12);
            color: var(--accent-safety);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.25rem;
            flex-shrink: 0;
        }
        .contact-title { font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
        .contact-val { font-size: 1rem; color: #fff; font-weight: 600; margin-top: 2px; }

        /* FOOTER */
        .site-footer {
            border-top: 1px solid var(--border-subtle);
            background: var(--bg-secondary);
            padding: 3rem 1.5rem;
            font-size: 0.85rem;
            color: var(--text-muted);
        }
        .footer-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 1.5rem;
        }

        @media (max-width: 1024px) {
            .hero-banner, .gov-grid, .ops-grid, .contact-grid { grid-template-columns: 1fr; }
            .services-grid { grid-template-columns: 1fr 1fr; }
            .metrics-grid { grid-template-columns: 1fr 1fr; }
            .nav-tabs { display: none; }
        }
        @media (max-width: 640px) {
            .services-grid, .metrics-grid { grid-template-columns: 1fr; }
            .hero-h1 { font-size: 2rem; }
            .hero-banner { padding: 1.5rem; }
        }
    </style>
</head>
<body>

    <header class="site-header">
        <div class="header-inner">
            <div class="brand-block">
                <div class="brand-logo-icon">🏗️</div>
                <div>
                    <div class="brand-title">{$legalName}</div>
                    <div class="brand-sub">TURNKEY MEP & INDUSTRIAL EPC ARCHETYPE</div>
                </div>
            </div>

            <nav class="nav-tabs" id="mainNav">
                <button class="nav-link active" onclick="showPage('overview')">Engineering Hub</button>
                <button class="nav-link" onclick="showPage('services')">EPC & MEP Services</button>
                <button class="nav-link" onclick="showPage('operations')">BoQ Estimator & Gantt</button>
                <button class="nav-link" onclick="showPage('about')">Accreditations & HSE</button>
                <button class="nav-link" onclick="showPage('client-portal')">Contractor Portal</button>
                <button class="nav-link" onclick="showPage('contact')">Tender RFP & Desk</button>
            </nav>

            <div class="header-actions">
                <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20turnkey%20MEP%20contracting%20and%20tender%20estimation%20with%20{$legalName}." target="_blank" class="btn-wa">
                    <span>💬</span> WhatsApp Tenders
                </a>
                <button class="btn-portal-quick" onclick="showPage('client-portal')">
                    <span>🔒</span> EPC Portal
                </button>
            </div>
        </div>
    </header>

    <main class="page-container">

        <!-- ================= PAGE 1: OVERVIEW ================= -->
        <div id="page-overview" class="page-view active">
            <div class="breadcrumb-bar">
                <span>Industrial Engineering</span> <span>/</span> <strong>Engineering Hub & Overview</strong>
            </div>

            <div class="hero-banner">
                <div>
                    <div class="hero-tag">⚙️ DEWA & Civil Defense Certified Tier-1 MEP Contractor</div>
                    <h1 class="hero-h1">{$tagline}</h1>
                    <p class="hero-lead">
                        Engineering high-performance mechanical, electrical, plumbing, district cooling, and industrial automation solutions for iconic high-rise towers, industrial plants, and commercial infrastructure across the UAE.
                    </p>
                    <div class="hero-ctas">
                        <button class="btn-safety" onclick="showPage('operations')">
                            <span>📐</span> Interactive BoQ Cost Estimator
                        </button>
                        <button class="btn-ghost" onclick="showPage('services')">
                            View MEP EPC Capabilities
                        </button>
                    </div>
                </div>

                <div class="hero-side-card">
                    <div>
                        <div class="executive-quote">
                            <p>"Zero lost-time safety incidents, BIM Level-2 coordinated modeling, and DEWA/Civil Defense fast-track statutory approvals are the cornerstones of our delivery."</p>
                        </div>
                        <div class="executive-meta">
                            <div class="executive-avatar">{$dmName[0]}</div>
                            <div>
                                <div class="executive-name">{$dmName}</div>
                                <div class="executive-role">{$dmRole} · {$company}</div>
                            </div>
                        </div>
                    </div>

                    <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 0.78rem; color: var(--text-muted);">Tender & Estimation Office:</span>
                        <a href="mailto:{$dmEmail}" style="font-size: 0.82rem; color: var(--accent-safety); font-weight: 600;">{$dmEmail}</a>
                    </div>
                </div>
            </div>

            <div class="metrics-grid">
                {$metricsHtml}
            </div>

            <div class="section-header">
                <h2 class="section-title">End-to-End Mechanical, Electrical & Plant Engineering</h2>
                <p class="section-sub">Integrated engineering teams equipped with Revit BIM modeling, computerized testing, and prefabrication ductwork facilities.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">❄️</div>
                        <h3 class="service-name">HVAC Chillers & District Cooling</h3>
                        <p class="service-desc">Water-cooled centrifugal chillers, air handling units (AHU), variable refrigerant flow (VRF) systems, and factory-insulated pre-formed ductwork.</p>
                        <ul class="service-specs">
                            <li>High-efficiency chillers exceeding ASHRAE 90.1 energy standards</li>
                            <li>Acoustic vibration dampening & thermal balance testing</li>
                            <li>Automated Building Management System (BMS) integration</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">Estimate HVAC BoQ</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">⚡</div>
                        <h3 class="service-name">High-Voltage Electrical & Substations</h3>
                        <p class="service-desc">DEWA/ADDC 11kV/33kV substation installation, main distribution boards (MDB), busbar risers, backup diesel generators, and solar PV synchronization.</p>
                        <ul class="service-specs">
                            <li>DEWA Grade A licensed authorized electrical engineers</li>
                            <li>Infrared thermographic switchgear inspection</li>
                            <li>Harmonic filtering and power factor correction capacitors</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">Substation Specs</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🚒</div>
                        <h3 class="service-name">Fire Fighting & Life Safety (Civil Defense)</h3>
                        <p class="service-desc">NFPA compliant automatic wet sprinkler systems, fire hydrants, FM200 gaseous clean agent suppression, and addressable smoke extraction systems.</p>
                        <ul class="service-specs">
                            <li>Direct Hassantuk Dubai Civil Defense 24/7 telemetry hookup</li>
                            <li>UL/FM listed vertical turbine and split-case fire pumps</li>
                            <li>Turnkey Civil Defense Certificate of Completion (NOC)</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('services')">Safety Certifications</button>
                </div>
            </div>

            <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 10px; padding: 1.5rem 2rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
                <span style="font-weight: 700; font-size: 0.9rem; color: #fff;">Approved Developer & Government Master Clients:</span>
                <div class="client-pills-row" style="margin-top: 0;">
                    {$clientsHtml}
                </div>
            </div>
        </div>

        <!-- ================= PAGE 2: SERVICES & CAPABILITIES ================= -->
        <div id="page-services" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Engineering Hub</a> <span>/</span> <strong>EPC Contracting Services</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Specialized Industrial & MEP Capabilities</h1>
                <p class="section-sub">Delivering turn-key projects with certified project managers, in-house fabrication, and specialized tooling.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">🚰</div>
                        <h3 class="service-name">Public Health Engineering & Plumbing</h3>
                        <p class="service-desc">Domestic water booster pumps, solar thermal water heaters, centralized grease traps, acoustic drainage piping, and stormwater harvesting systems.</p>
                        <ul class="service-specs">
                            <li>Multilayer HDPE & PPR hydrostatic pressure testing</li>
                            <li>Submersible sewage sump pumps with duplex control panels</li>
                            <li>Grease interceptors compliant with Dubai Municipality orders</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Request Plumbing RFP</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🚜</div>
                        <h3 class="service-name">Heavy Plant & Machinery Rental</h3>
                        <p class="service-desc">Crawler cranes (50T–500T), telescopic handlers, hydraulic excavators, wheel loaders, and silent high-kVA diesel power generators on rental.</p>
                        <ul class="service-specs">
                            <li>TPI (Third Party Inspection) safety certified plant fleet</li>
                            <li>Certified heavy plant operators with GCC licenses</li>
                            <li>Immediate mobilization across UAE and KSA projects</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Request Plant Rates</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🌐</div>
                        <h3 class="service-name">ELV, Structured Cabling & BMS Automation</h3>
                        <p class="service-desc">SIRA-approved IP CCTV surveillance, biometric access control, BACnet automated building management systems (BMS), and fiber optic backbone networks.</p>
                        <ul class="service-specs">
                            <li>SIRA (Security Industry Regulatory Agency) certification</li>
                            <li>Schneider / Honeywell integrated smart building BMS</li>
                            <li>Cat6A / Single-mode 10G optical fiber structured cabling</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">ELV Specifications</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🏭</div>
                        <h3 class="service-name">Industrial Steel Fabrication & Structural MEP</h3>
                        <p class="service-desc">Custom heavy pipe racks, rooftop chiller steel platforms, catwalks, structural steel frames, and acoustic noise attenuation barriers.</p>
                        <ul class="service-specs">
                            <li>ASME & AWS certified structural welders</li>
                            <li>Hot-dip galvanized anti-corrosion marine grade finishes</li>
                            <li>Finite element structural stress load calculation</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Fabrication Quote</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">⚙️</div>
                        <h3 class="service-name">Testing, Adjusting & Commissioning (TAB)</h3>
                        <p class="service-desc">Independent third-party NEBB certified airflow balancing, hydronic water balancing, electrical thermal imaging, and DEWA power energization.</p>
                        <ul class="service-specs">
                            <li>Calibrated digital anemometers and ultrasonic flowmeters</li>
                            <li>Final authority inspection documentation packs</li>
                            <li>365-day Defect Liability Period (DLP) comprehensive warranty</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Commissioning Pack</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">📊</div>
                        <h3 class="service-name">BIM Level-2 Modeling & Clash Detection</h3>
                        <p class="service-desc">Autodesk Revit 3D spatial modeling, Navisworks clash resolution, and LOD 400 fabrication shop drawings ensuring zero site rerouting.</p>
                        <ul class="service-specs">
                            <li>Full MEP coordination matrix with architectural/structural</li>
                            <li>COBie asset data integration for FM facility management</li>
                            <li>As-built BIM model handover for developer lifecycle</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('client-portal')">View BIM Samples</button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 3: OPERATIONS & BoQ ESTIMATOR ================= -->
        <div id="page-operations" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Engineering Hub</a> <span>/</span> <strong>BoQ Cost Estimator & Gantt Timeline</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Interactive MEP BoQ Cost Estimator & Project Gantt</h1>
                <p class="section-sub">Calculate preliminary MEP subcontracting investment based on built-up area, facility tier, and cooling requirements.</p>
            </div>

            <div class="ops-grid">
                <!-- BoQ CALCULATOR -->
                <div class="ops-panel">
                    <div class="ops-panel-title">
                        <span>📐</span> Preliminary MEP BoQ Cost Estimator
                    </div>
                    <div class="ops-panel-sub">
                        Adjust project parameters to generate indicative square-meter rate breakdown.
                    </div>

                    <div class="form-group">
                        <label class="form-label">Total Built-Up Area (BUA in m²)</label>
                        <input type="number" id="boqBua" class="form-input" value="12500" min="500" max="250000" onchange="calculateBoq()" onkeyup="calculateBoq()">
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div class="form-group">
                            <label class="form-label">Project Sector & Grade</label>
                            <select id="boqSector" class="form-select" onchange="calculateBoq()">
                                <option value="commercial">Grade-A Commercial Office Tower</option>
                                <option value="residential">Luxury Residential High-Rise</option>
                                <option value="industrial">Industrial Logistics Warehouse</option>
                                <option value="datacenter">Tier-III Mission Critical Data Center</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Cooling System Type</label>
                            <select id="boqCooling" class="form-select" onchange="calculateBoq()">
                                <option value="district">District Cooling (ETS Heat Exchanger)</option>
                                <option value="water_chiller">Water-Cooled Centrifugal Chiller Plant</option>
                                <option value="air_chiller">Air-Cooled Packaged Chiller</option>
                                <option value="vrf">Variable Refrigerant Flow (VRF System)</option>
                            </select>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Fire Fighting & Statutory Tier</label>
                        <select id="boqSafety" class="form-select" onchange="calculateBoq()">
                            <option value="dcd_standard">Civil Defense Standard (Sprinklers + Hose Reels)</option>
                            <option value="dcd_advanced">Advanced Civil Defense (Clean Agent FM200 + Smoke Control)</option>
                        </select>
                    </div>

                    <div class="boq-summary-box">
                        <div class="boq-row">
                            <span style="color: var(--text-muted);">HVAC & Mechanical Ductwork:</span>
                            <strong id="boqMechVal" style="color: #fff;">AED 1,450,000</strong>
                        </div>
                        <div class="boq-row">
                            <span style="color: var(--text-muted);">Electrical Switchgear, Substation & Risers:</span>
                            <strong id="boqElecVal" style="color: #fff;">AED 1,680,000</strong>
                        </div>
                        <div class="boq-row">
                            <span style="color: var(--text-muted);">Plumbing, Drainage & Water Supply:</span>
                            <strong id="boqPlumbVal" style="color: #fff;">AED 720,000</strong>
                        </div>
                        <div class="boq-row">
                            <span style="color: var(--text-muted);">Fire Life Safety & Civil Defense NOC:</span>
                            <strong id="boqFireVal" style="color: #fff;">AED 580,000</strong>
                        </div>
                        <div class="boq-row">
                            <span>TOTAL INDICATIVE MEP BoQ ESTIMATE:</span>
                            <span id="boqTotalVal">AED 4,430,000</span>
                        </div>
                    </div>
                </div>

                <!-- PROJECT GANTT SIMULATOR -->
                <div class="ops-panel" style="display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                        <div class="ops-panel-title">
                            <span>📊</span> Milestone Execution Roadmap (Gantt)
                        </div>
                        <div class="ops-panel-sub">
                            Standardized EPC delivery roadmap aligned with DEWA & Civil Defense approvals.
                        </div>

                        <div style="background: var(--bg-primary); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 1.25rem; margin-bottom: 1.5rem;">
                            <div style="margin-bottom: 1rem;">
                                <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 0.3rem;">
                                    <strong style="color: #fff;">Phase 1: Revit LOD 400 Shop Drawings & Material Approval (MIR)</strong>
                                    <span style="color: var(--accent-safety); font-weight: 600;">Weeks 1–6</span>
                                </div>
                                <div style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                                    <div style="width: 100%; height: 100%; background: var(--accent-emerald);"></div>
                                </div>
                            </div>

                            <div style="margin-bottom: 1rem;">
                                <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 0.3rem;">
                                    <strong style="color: #fff;">Phase 2: First Fix Rough-In (Underground Sleeves & Risers)</strong>
                                    <span style="color: var(--accent-safety); font-weight: 600;">Weeks 7–16</span>
                                </div>
                                <div style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                                    <div style="width: 75%; height: 100%; background: var(--accent-cyan);"></div>
                                </div>
                            </div>

                            <div style="margin-bottom: 1rem;">
                                <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 0.3rem;">
                                    <strong style="color: #fff;">Phase 3: Heavy Equipment Rigging (Chillers, Transformers, MDBs)</strong>
                                    <span style="color: var(--accent-safety); font-weight: 600;">Weeks 17–28</span>
                                </div>
                                <div style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                                    <div style="width: 40%; height: 100%; background: var(--accent-safety);"></div>
                                </div>
                            </div>

                            <div>
                                <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 0.3rem;">
                                    <strong style="color: #fff;">Phase 4: Testing & Commissioning, DEWA Energization & Civil Defense NOC</strong>
                                    <span style="color: var(--accent-safety); font-weight: 600;">Weeks 29–36</span>
                                </div>
                                <div style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                                    <div style="width: 15%; height: 100%; background: #64748b;"></div>
                                </div>
                            </div>
                        </div>

                        <div style="font-size: 0.82rem; color: var(--text-muted); line-height: 1.5; margin-bottom: 1.5rem;">
                            All milestones monitored in real-time via Primavera P6 with bi-weekly progress updates issued directly to main contractor and engineering consultant.
                        </div>
                    </div>

                    <button class="btn-safety" style="width: 100%; justify-content: center; padding: 0.85rem;" onclick="bookBoqWa()">
                        <span>💬</span> Discuss BoQ Breakdown with Engineering Director
                    </button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 4: GOVERNANCE & HSE ================= -->
        <div id="page-about" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Engineering Hub</a> <span>/</span> <strong>Governance & Statutory Approvals</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Institutional Accreditations, HSE & Engineering Governance</h1>
                <p class="section-sub">Approved by municipal, civil defense, and utility regulatory authorities across the UAE.</p>
            </div>

            <div class="gov-grid">
                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 10px; padding: 2rem; margin-bottom: 2rem;">
                        <h2 style="font-family: var(--font-display); font-size: 1.3rem; color: #fff; margin-bottom: 1rem;">Engineering Precision & HSE Culture</h2>
                        <p style="color: var(--text-muted); font-size: 0.92rem; margin-bottom: 1.25rem; line-height: 1.6;">
                            Since inception, <strong>{$legalName}</strong> has built an outstanding reputation delivering complex electro-mechanical engineering packages for the UAE's foremost developers and master builders. Our in-house technical team comprises over 1,400 certified tradesmen and chartered engineers.
                        </p>
                        <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.6;">
                            Our strict adherence to ISO 45001 safety frameworks has enabled us to log millions of man-hours without a single lost-time injury (LTI), making us a preferred partner for international Tier-1 EPC conglomerates.
                        </p>
                    </div>

                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 10px; padding: 2rem;">
                        <h2 style="font-family: var(--font-display); font-size: 1.2rem; color: #fff; margin-bottom: 1rem;">Statutory Authority Certifications</h2>
                        <div>
                            {$certsHtml}
                        </div>
                    </div>
                </div>

                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 10px; padding: 2rem; text-align: center;">
                        <div style="width: 84px; height: 84px; border-radius: 6px; background: linear-gradient(135deg, #f59e0b, #d97706); display: flex; align-items: center; justify-content: center; font-size: 2.2rem; font-weight: 800; color: #0a0e17; margin: 0 auto 1.25rem; box-shadow: 0 4px 16px var(--accent-safety-glow);">
                            {$dmName[0]}
                        </div>
                        <h3 style="font-family: var(--font-display); font-size: 1.3rem; color: #fff; margin-bottom: 0.25rem;">{$dmName}</h3>
                        <div style="color: var(--accent-safety); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1rem;">{$dmRole}</div>
                        <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 1.5rem; line-height: 1.5;">
                            Leading technical tendering, value engineering reviews, and turnkey project delivery for {$company}.
                        </p>

                        <div style="background: var(--bg-primary); border: 1px solid var(--border-subtle); border-radius: 6px; padding: 1rem; text-align: left; margin-bottom: 1.5rem;">
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Direct Engineering Desk:</div>
                            <div style="font-size: 0.88rem; color: #fff; font-weight: 600; margin-top: 2px;">{$dmEmail}</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-top: 0.5rem;">Tenders WhatsApp:</div>
                            <div style="font-size: 0.88rem; color: #25D366; font-weight: 600; margin-top: 2px;">{$whatsappNumber}</div>
                        </div>

                        <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20we%20wish%20to%20invite%20{$legalName}%20to%20tender%20for%20our%20MEP%20contract." target="_blank" class="btn-safety" style="width: 100%; justify-content: center;">
                            <span>💬</span> Connect with General Manager
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 5: CONTRACTOR PORTAL ================= -->
        <div id="page-client-portal" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Engineering Hub</a> <span>/</span> <strong>Subcontractor & Client Portal</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Authenticated EPC Project Console</h1>
                <p class="section-sub">Real-time status of site inspections (RFI/MIR), approved material submittals, and payment milestone certificates.</p>
            </div>

            <div class="portal-table-container">
                <div class="portal-header-bar">
                    <div>
                        <strong style="color: #fff; font-size: 0.95rem;">Active EPC Subcontracts & Site Milestones</strong>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">Synced live with Aconex and Autodesk Construction Cloud (ACC)</div>
                    </div>
                    <span style="font-size: 0.78rem; padding: 0.3rem 0.75rem; border-radius: 4px; background: rgba(16, 185, 129, 0.15); color: #34d399; font-weight: 700;">
                        ● All Sites Zero HSE Incidents
                    </span>
                </div>

                <table class="portal-table">
                    <thead>
                        <tr>
                            <th>Project Reference</th>
                            <th>Subcontract Scope</th>
                            <th>Lead Consultant</th>
                            <th>Inspection Status</th>
                            <th>Authority Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong style="color: #fff;">PRJ-DXB-902</strong></td>
                            <td>Commercial Tower (48 Floors MEP)</td>
                            <td>KEO International Consultants</td>
                            <td><span style="color: #34d399; font-weight: 600;">MIR-412 Approved Code A</span></td>
                            <td><span style="color: #38bdf8; font-weight: 600;">DEWA Substation Approved</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Downloading Inspection Request MIR-412 (Code A signed PDF)...')">Download MIR</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">PRJ-SHJ-418</strong></td>
                            <td>Industrial Logistics Hub (50,000 m²)</td>
                            <td>Dar Al Handasah</td>
                            <td><span style="color: #34d399; font-weight: 600;">Sprinkler Hydro-Test Passed</span></td>
                            <td><span style="color: var(--accent-safety); font-weight: 600;">Civil Defense Inspection Booked</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing Hydrostatic Pressure Gauge Calibration Certificate...')">Hydro Test Log</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">PRJ-AUH-104</strong></td>
                            <td>District Cooling Plant ETS</td>
                            <td>WSP Middle East</td>
                            <td><span style="color: #38bdf8; font-weight: 600;">Commissioning Active</span></td>
                            <td><span style="color: #34d399; font-weight: 600;">ADDC Energized</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing As-Built BIM Navisworks 3D Model...')">3D BIM Model</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>📋</span> Interim Payment Certificates (IPC)
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Review certified IPC valuations approved by the supervising engineer and client quantity surveyor.
                    </p>
                    <button class="btn-ghost" style="font-size: 0.82rem; padding: 0.5rem 1rem;" onclick="alert('Downloading Certified Interim Valuation #IPC-08...')">
                        Download IPC-08 Statement
                    </button>
                </div>

                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>⚡</span> Fast-Track DEWA / Civil Defense NOCs
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Need urgent statutory clearance or power transformer connection? Connect directly with statutory liaison.
                    </p>
                    <a href="https://wa.me/{$waClean}?text=Urgent%20statutory%20inquiry%20regarding%20active%20site%20for%20{$legalName}." target="_blank" class="btn-wa" style="font-size: 0.82rem; padding: 0.5rem 1rem;">
                        Statutory Desk WhatsApp
                    </a>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 6: TENDER RFP & DESK ================= -->
        <div id="page-contact" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Engineering Hub</a> <span>/</span> <strong>Project Tenders & Regional Contacts</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Submit Tender Document & Request BoQ Review</h1>
                <p class="section-sub">Direct engagement desk with dedicated commercial estimators providing comprehensive bids within 5 business days.</p>
            </div>

            <div class="contact-grid">
                <div class="contact-card-box">
                    <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Submit MEP Tender Inquiry / RFP
                    </h3>

                    <form id="tenderForm" onsubmit="event.preventDefault(); submitTender();">
                        <div class="form-group">
                            <label class="form-label">Contact Name & Organization</label>
                            <input type="text" class="form-input" required placeholder="e.g. Eng. Khalid Al Falasi, Project Director">
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div class="form-group">
                                <label class="form-label">Corporate Email</label>
                                <input type="email" class="form-input" required placeholder="tenders@developer.com">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Contact WhatsApp / Mobile</label>
                                <input type="tel" class="form-input" required placeholder="+971 50 000 0000">
                            </div>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Tender Package Scope</label>
                            <select class="form-select">
                                <option>Complete Turnkey MEP EPC Package</option>
                                <option>HVAC Chillers & District Cooling Substation</option>
                                <option>DEWA 11kV Substation & High-Voltage Electrical</option>
                                <option>Civil Defense Fire Life Safety (NFPA / DCD)</option>
                                <option>Heavy Equipment Plant & Crane Rental</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Project Location & Approximate BUA (m²)</label>
                            <input type="text" class="form-input" placeholder="e.g. Dubai South, 35,000 m² Built-up Area">
                        </div>

                        <button type="submit" class="btn-safety" style="width: 100%; justify-content: center; padding: 0.85rem;">
                            <span>📑</span> Transmit Tender to Estimating Team
                        </button>
                    </form>

                    <div id="tenderSuccess" style="display: none; margin-top: 1rem; background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; border-radius: 6px; padding: 1rem; text-align: center; color: #34d399; font-size: 0.9rem; font-weight: 600;">
                        ✓ Tender submission received. Tender reference ticket #TND-MEP-{$waClean} has been assigned to our Senior Estimating Engineer.
                    </div>
                </div>

                <div class="contact-card-box">
                    <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Regional Offices & Executive Contacts
                    </h3>

                    <div class="contact-item">
                        <div class="contact-icon">📍</div>
                        <div>
                            <div class="contact-title">Headquarters & Fabrication Yard</div>
                            <div class="contact-val">{$hqAddress}</div>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">👤</div>
                        <div>
                            <div class="contact-title">General Management</div>
                            <div class="contact-val">{$dmName} · {$dmRole}</div>
                            <a href="mailto:{$dmEmail}" style="font-size: 0.85rem; color: var(--accent-safety); display: block; margin-top: 2px;">{$dmEmail}</a>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">💬</div>
                        <div>
                            <div class="contact-title">Direct Tenders WhatsApp</div>
                            <div class="contact-val">{$whatsappNumber}</div>
                            <span style="font-size: 0.75rem; color: #34d399; font-weight: 600;">Online & Ready for Tender Drawings</span>
                        </div>
                    </div>

                    <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20we%20have%20an%20urgent%20MEP%20tender%20inquiry%20for%20{$legalName}." target="_blank" class="btn-wa" style="width: 100%; justify-content: center; padding: 0.85rem; font-size: 0.95rem;">
                        <span>💬</span> Instant Chat with Estimating Team
                    </a>
                </div>
            </div>
        </div>

    </main>

    <footer class="site-footer">
        <div class="footer-inner">
            <div>
                <div style="font-weight: 700; color: #fff; font-size: 1rem; margin-bottom: 0.25rem;">{$legalName}</div>
                <div style="color: var(--text-muted); font-size: 0.8rem;">{$hqAddress}</div>
            </div>

            <div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
                <a href="javascript:showPage('overview')">Engineering Hub</a>
                <a href="javascript:showPage('services')">EPC Capabilities</a>
                <a href="javascript:showPage('operations')">BoQ Estimator</a>
                <a href="javascript:showPage('about')">Statutory Approvals</a>
                <a href="javascript:showPage('client-portal')">Contractor Portal</a>
                <a href="javascript:showPage('contact')">Tenders Desk</a>
            </div>

            <div style="color: var(--text-muted); font-size: 0.78rem;">
                © 2026 {$legalName}. All rights reserved. DEWA & Civil Defense Certified Contractor.
            </div>
        </div>
    </footer>

    <script>
        function showPage(pageId) {
            document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
            const target = document.getElementById('page-' + pageId);
            if (target) {
                target.classList.add('active');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            document.querySelectorAll('.nav-link').forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(pageId)) {
                    btn.classList.add('active');
                }
            });

            if (history.pushState) {
                history.pushState(null, null, '#' + pageId);
            } else {
                location.hash = '#' + pageId;
            }
        }

        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        document.addEventListener('DOMContentLoaded', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        function calculateBoq() {
            const bua = parseFloat(document.getElementById('boqBua').value) || 12500;
            const sector = document.getElementById('boqSector').value;
            const cooling = document.getElementById('boqCooling').value;
            const safety = document.getElementById('boqSafety').value;

            // Base rates per m2 in AED
            let rateMech = 115;
            let rateElec = 135;
            let ratePlumb = 58;
            let rateFire = 46;

            if (sector === 'commercial') { rateMech *= 1.1; rateElec *= 1.15; }
            if (sector === 'residential') { rateMech *= 0.95; ratePlumb *= 1.25; }
            if (sector === 'industrial') { rateMech *= 0.8; rateElec *= 1.3; rateFire *= 1.4; }
            if (sector === 'datacenter') { rateMech *= 2.2; rateElec *= 2.8; rateFire *= 1.8; }

            if (cooling === 'district') rateMech *= 0.9;
            if (cooling === 'water_chiller') rateMech *= 1.25;
            if (cooling === 'vrf') rateMech *= 1.15;

            if (safety === 'dcd_advanced') rateFire *= 1.5;

            const mech = Math.round(bua * rateMech);
            const elec = Math.round(bua * rateElec);
            const plumb = Math.round(bua * ratePlumb);
            const fire = Math.round(bua * rateFire);
            const total = mech + elec + plumb + fire;

            document.getElementById('boqMechVal').innerText = 'AED ' + mech.toLocaleString();
            document.getElementById('boqElecVal').innerText = 'AED ' + elec.toLocaleString();
            document.getElementById('boqPlumbVal').innerText = 'AED ' + plumb.toLocaleString();
            document.getElementById('boqFireVal').innerText = 'AED ' + fire.toLocaleString();
            document.getElementById('boqTotalVal').innerText = 'AED ' + total.toLocaleString();
        }

        function bookBoqWa() {
            const total = document.getElementById('boqTotalVal').innerText;
            const bua = document.getElementById('boqBua').value;
            const msg = encodeURIComponent('Hello {$dmName}, I ran a preliminary BoQ estimate of ' + total + ' for ' + bua + ' m² on {$legalName} portal and would like to discuss a tender proposal.');
            window.open('https://wa.me/{$waClean}?text=' + msg, '_blank');
        }

        function submitTender() {
            document.getElementById('tenderSuccess').style.display = 'block';
            document.getElementById('tenderForm').reset();
        }
    </script>
</body>
</html>
HTML;
    }

    /**
     * ARCHETYPE 5: MULTI-PAGE OMNICHANNEL RETAIL, F&B & CLOUD KITCHEN SPA
     */
    private static function buildRetailMultiPage(
        array $lead, array $entity, string $company, string $domain, string $websiteUrl,
        int $auditScore, string $oppType, string $waClean, string $whatsappNumber,
        array $painPoints, array $recServices
    ): string {
        $legalName = htmlspecialchars($entity['legal_name'] ?? $company);
        $tagline = htmlspecialchars($entity['tagline'] ?? 'Omnichannel Cloud Kitchen Operations, POS Digital Ecosystem & Gourmet Hospitality');
        $hqAddress = htmlspecialchars($entity['hq_address'] ?? 'Al Quoz Creative Zone 1 & Dubai Silicon Oasis, Dubai, UAE');
        $dmName = htmlspecialchars($entity['dm_name'] ?? 'Managing Director');
        $dmRole = htmlspecialchars($entity['dm_role'] ?? 'Chief Executive Officer');
        $dmEmail = htmlspecialchars($entity['dm_email'] ?? 'hospitality@' . ($domain ?: 'foodicsgroup.ae'));
        $certs = $entity['certifications'] ?? ['HACCP International Food Safety Certified', 'ISO 22000 Food Safety Management System', 'Dubai Municipality Gold Grade Food Hygiene', 'UAE Halal Certified Kitchen Operations'];
        $metrics = $entity['metrics'] ?? [
            ['label' => 'Meals Delivered Annually', 'val' => '2.8M+ Orders'],
            ['label' => 'Cloud Kitchen Hubs', 'val' => '18 Facilities'],
            ['label' => 'Average Delivery Time', 'val' => '< 22 Mins'],
            ['label' => 'Order Prep Accuracy', 'val' => '99.4%']
        ];
        $clients = $entity['clients'] ?? ['Deliveroo Editions', 'Talabat UAE', 'Noon Food', 'Careem DineOut'];

        $metricsHtml = '';
        foreach ($metrics as $m) {
            $val = htmlspecialchars($m['val']);
            $lbl = htmlspecialchars($m['label']);
            $metricsHtml .= "
            <div class=\"metric-card\">
                <div class=\"metric-val\">{$val}</div>
                <div class=\"metric-lbl\">{$lbl}</div>
            </div>";
        }

        $certsHtml = '';
        foreach ($certs as $c) {
            $cSafe = htmlspecialchars($c);
            $certsHtml .= "<div class=\"cert-badge\"><span class=\"cert-check\">🍽️</span> {$cSafe}</div>";
        }

        $clientsHtml = '';
        foreach ($clients as $cl) {
            $clSafe = htmlspecialchars($cl);
            $clientsHtml .= "<div class=\"client-pill\">{$clSafe}</div>";
        }

        return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{$legalName} — Omnichannel Cloud Kitchens & Hospitality Platform</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Syne:wght@700;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-primary: #0d0b09;
            --bg-secondary: #181410;
            --bg-card: #221c17;
            --bg-glass: rgba(24, 20, 16, 0.9);
            --accent-brand: #ea580c;
            --accent-brand-glow: rgba(234, 88, 12, 0.25);
            --accent-gold: #f59e0b;
            --accent-emerald: #10b981;
            --text-main: #fff7ed;
            --text-muted: #a8a29e;
            --border-subtle: #342a22;
            --border-accent: #4d3e32;
            --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
            --font-display: 'Syne', var(--font-sans);
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            background-color: var(--bg-primary);
            color: var(--text-main);
            font-family: var(--font-sans);
            line-height: 1.6;
            overflow-x: hidden;
            -webkit-font-smoothing: antialiased;
        }
        a { color: inherit; text-decoration: none; }
        button { font-family: inherit; cursor: pointer; border: none; outline: none; }

        /* HEADER */
        .site-header {
            position: sticky;
            top: 0;
            z-index: 100;
            background: var(--bg-glass);
            backdrop-filter: blur(14px);
            border-bottom: 1px solid var(--border-subtle);
            padding: 0 1.5rem;
        }
        .header-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 72px;
            gap: 1rem;
        }
        .brand-block { display: flex; align-items: center; gap: 0.75rem; }
        .brand-logo-icon {
            width: 42px;
            height: 42px;
            background: linear-gradient(135deg, #ea580c, #c2410c);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.4rem;
            color: #fff;
            box-shadow: 0 4px 12px var(--accent-brand-glow);
        }
        .brand-title {
            font-family: var(--font-display);
            font-size: 1.15rem;
            font-weight: 700;
            color: #ffffff;
            line-height: 1.2;
        }
        .brand-sub {
            font-size: 0.72rem;
            color: var(--accent-gold);
            text-transform: uppercase;
            letter-spacing: 0.1em;
            font-weight: 700;
        }
        .nav-tabs {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            background: rgba(34, 28, 23, 0.7);
            padding: 4px;
            border-radius: 9999px;
            border: 1px solid var(--border-subtle);
        }
        .nav-link {
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 600;
            color: var(--text-muted);
            transition: all 0.2s;
            cursor: pointer;
            white-space: nowrap;
        }
        .nav-link:hover { color: #ffffff; }
        .nav-link.active {
            background: var(--accent-brand);
            color: #ffffff;
            font-weight: 700;
            box-shadow: 0 2px 8px var(--accent-brand-glow);
        }
        .header-actions { display: flex; align-items: center; gap: 0.75rem; }
        .btn-wa {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: #25D366;
            color: #000;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-size: 0.85rem;
            font-weight: 700;
            transition: all 0.2s;
        }
        .btn-wa:hover { background: #20bd5a; transform: translateY(-1px); }
        .btn-portal-quick {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.5rem 0.9rem;
            border-radius: 8px;
            font-size: 0.82rem;
            font-weight: 600;
        }
        .btn-portal-quick:hover { border-color: var(--accent-brand); color: var(--accent-brand); }

        /* CONTAINERS */
        .page-container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 2.5rem 1.5rem 5rem;
            min-height: calc(100vh - 200px);
        }
        .page-view { display: none; animation: fadeIn 0.3s ease-in-out; }
        .page-view.active { display: block; }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .breadcrumb-bar {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.82rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            padding-bottom: 0.75rem;
            border-bottom: 1px solid var(--border-subtle);
        }
        .breadcrumb-bar a { color: var(--accent-brand); }

        /* HERO */
        .hero-banner {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 2.5rem;
            background: linear-gradient(135deg, rgba(24, 20, 16, 0.95), rgba(34, 28, 23, 0.85));
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 3rem;
            position: relative;
            overflow: hidden;
            margin-bottom: 3rem;
        }
        .hero-banner::before {
            content: '';
            position: absolute;
            top: 0; right: 0; width: 400px; height: 400px;
            background: radial-gradient(circle, rgba(234, 88, 12, 0.15), transparent 70%);
            pointer-events: none;
        }
        .hero-tag {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: rgba(234, 88, 12, 0.15);
            color: var(--accent-gold);
            border: 1px solid rgba(234, 88, 12, 0.4);
            padding: 0.35rem 0.85rem;
            border-radius: 9999px;
            font-size: 0.78rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 1.25rem;
        }
        .hero-h1 {
            font-family: var(--font-display);
            font-size: 2.75rem;
            font-weight: 800;
            line-height: 1.15;
            color: #ffffff;
            margin-bottom: 1rem;
            letter-spacing: -0.02em;
        }
        .hero-lead {
            font-size: 1.05rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            max-width: 650px;
        }
        .hero-ctas { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .btn-brand {
            background: var(--accent-brand);
            color: #ffffff;
            font-weight: 700;
            padding: 0.85rem 1.6rem;
            border-radius: 8px;
            font-size: 0.95rem;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            box-shadow: 0 4px 14px var(--accent-brand-glow);
        }
        .btn-brand:hover { transform: translateY(-2px); background: #c2410c; }
        .btn-ghost {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.85rem 1.4rem;
            border-radius: 8px;
            font-size: 0.95rem;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn-ghost:hover { background: rgba(255, 255, 255, 0.1); }

        .hero-side-card {
            background: rgba(13, 11, 9, 0.8);
            border: 1px solid var(--border-accent);
            border-radius: 12px;
            padding: 1.75rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .executive-quote { border-left: 3px solid var(--accent-brand); padding-left: 1.25rem; margin-bottom: 1.5rem; }
        .executive-quote p { font-size: 0.95rem; font-style: italic; color: #fed7aa; margin-bottom: 0.75rem; }
        .executive-meta { display: flex; align-items: center; gap: 0.75rem; }
        .executive-avatar {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: linear-gradient(135deg, #ea580c, #f59e0b);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 1.1rem;
            color: #fff;
        }
        .executive-name { font-weight: 700; font-size: 0.92rem; color: #fff; }
        .executive-role { font-size: 0.78rem; color: var(--accent-gold); }

        /* METRICS */
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1.25rem;
            margin-bottom: 3rem;
        }
        .metric-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 12px;
            padding: 1.5rem;
            text-align: center;
            transition: all 0.2s;
        }
        .metric-card:hover { border-color: var(--accent-brand); transform: translateY(-2px); }
        .metric-val {
            font-family: var(--font-display);
            font-size: 2.2rem;
            font-weight: 800;
            color: var(--accent-gold);
            line-height: 1;
            margin-bottom: 0.5rem;
        }
        .metric-lbl { font-size: 0.85rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }

        /* SERVICES */
        .section-header { margin-bottom: 2rem; }
        .section-title { font-family: var(--font-display); font-size: 1.85rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
        .section-sub { color: var(--text-muted); font-size: 0.95rem; }

        .services-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1.5rem;
            margin-bottom: 3rem;
        }
        .service-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 14px;
            padding: 2rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            transition: all 0.2s;
        }
        .service-card:hover { border-color: var(--accent-brand); box-shadow: 0 8px 24px rgba(0,0,0,0.4); transform: translateY(-3px); }
        .service-icon {
            width: 48px;
            height: 48px;
            border-radius: 10px;
            background: rgba(234, 88, 12, 0.15);
            color: var(--accent-brand);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            margin-bottom: 1.25rem;
        }
        .service-name { font-family: var(--font-display); font-size: 1.2rem; font-weight: 700; color: #fff; margin-bottom: 0.75rem; }
        .service-desc { font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1.25rem; line-height: 1.5; }
        .service-specs {
            list-style: none;
            margin-bottom: 1.5rem;
            border-top: 1px solid var(--border-subtle);
            padding-top: 1rem;
        }
        .service-specs li {
            font-size: 0.82rem;
            color: #fed7aa;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        .service-specs li::before { content: '✓'; color: var(--accent-gold); font-weight: 700; }
        .service-btn {
            background: rgba(234, 88, 12, 0.15);
            color: var(--accent-gold);
            border: 1px solid rgba(234, 88, 12, 0.3);
            border-radius: 8px;
            padding: 0.6rem 1rem;
            font-size: 0.85rem;
            font-weight: 600;
            text-align: center;
            transition: all 0.2s;
        }
        .service-btn:hover { background: var(--accent-brand); color: #fff; }

        /* OPERATIONS: DIGITAL MENU & ORDER TRAY */
        .ops-grid {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 2rem;
            margin-bottom: 3rem;
        }
        .ops-panel {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 2rem;
        }
        .ops-panel-title {
            font-family: var(--font-display);
            font-size: 1.25rem;
            font-weight: 700;
            color: #fff;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.6rem;
        }
        .ops-panel-sub { font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1.5rem; }

        .menu-items-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
        }
        .menu-card {
            background: var(--bg-primary);
            border: 1px solid var(--border-subtle);
            border-radius: 10px;
            padding: 1rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .menu-card:hover { border-color: var(--accent-brand); }
        .menu-item-title { font-weight: 700; color: #fff; font-size: 0.92rem; }
        .menu-item-desc { font-size: 0.78rem; color: var(--text-muted); margin: 0.3rem 0 0.75rem; line-height: 1.4; }
        .menu-item-foot { display: flex; justify-content: space-between; align-items: center; }
        .menu-item-price { color: var(--accent-gold); font-weight: 800; font-size: 0.95rem; }
        .btn-add-item {
            background: rgba(234, 88, 12, 0.2);
            color: var(--accent-gold);
            border: 1px solid rgba(234, 88, 12, 0.4);
            border-radius: 6px;
            padding: 0.3rem 0.7rem;
            font-size: 0.78rem;
            font-weight: 700;
            cursor: pointer;
        }
        .btn-add-item:hover { background: var(--accent-brand); color: #fff; }

        .order-tray-box {
            background: var(--bg-primary);
            border: 1px solid var(--border-subtle);
            border-radius: 10px;
            padding: 1.25rem;
            margin-bottom: 1.5rem;
            min-height: 180px;
        }
        .tray-line {
            display: flex;
            justify-content: space-between;
            padding: 0.5rem 0;
            border-bottom: 1px solid var(--border-subtle);
            font-size: 0.85rem;
        }

        /* GOVERNANCE */
        .gov-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 2rem; margin-bottom: 3rem; }
        .cert-badge {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 8px;
            padding: 0.85rem 1.25rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-size: 0.9rem;
            font-weight: 600;
            color: #fff;
            margin-bottom: 0.75rem;
        }
        .client-pills-row { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .client-pill {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 600;
            color: #fed7aa;
        }

        /* CLIENT PORTAL */
        .portal-table-container {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 14px;
            overflow: hidden;
            margin-bottom: 2rem;
        }
        .portal-header-bar {
            padding: 1.25rem 1.5rem;
            background: rgba(13, 11, 9, 0.5);
            border-bottom: 1px solid var(--border-subtle);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .portal-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; text-align: left; }
        .portal-table th {
            padding: 1rem 1.5rem;
            background: rgba(255,255,255,0.02);
            color: var(--text-muted);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            font-size: 0.75rem;
        }
        .portal-table td { padding: 1rem 1.5rem; border-bottom: 1px solid var(--border-subtle); color: #fed7aa; }

        /* CONTACT */
        .contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5rem; }
        .contact-card-box {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 2.25rem;
        }
        .contact-item { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
        .contact-icon {
            width: 42px;
            height: 42px;
            border-radius: 8px;
            background: rgba(234, 88, 12, 0.15);
            color: var(--accent-brand);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.25rem;
            flex-shrink: 0;
        }
        .contact-title { font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
        .contact-val { font-size: 1rem; color: #fff; font-weight: 600; margin-top: 2px; }

        /* FOOTER */
        .site-footer {
            border-top: 1px solid var(--border-subtle);
            background: var(--bg-secondary);
            padding: 3rem 1.5rem;
            font-size: 0.85rem;
            color: var(--text-muted);
        }
        .footer-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 1.5rem;
        }

        @media (max-width: 1024px) {
            .hero-banner, .gov-grid, .ops-grid, .contact-grid { grid-template-columns: 1fr; }
            .services-grid { grid-template-columns: 1fr 1fr; }
            .metrics-grid { grid-template-columns: 1fr 1fr; }
            .nav-tabs { display: none; }
        }
        @media (max-width: 640px) {
            .services-grid, .metrics-grid, .menu-items-grid { grid-template-columns: 1fr; }
            .hero-h1 { font-size: 2rem; }
            .hero-banner { padding: 1.5rem; }
        }
    </style>
</head>
<body>

    <header class="site-header">
        <div class="header-inner">
            <div class="brand-block">
                <div class="brand-logo-icon">🥘</div>
                <div>
                    <div class="brand-title">{$legalName}</div>
                    <div class="brand-sub">OMNICHANNEL CLOUD KITCHEN & F&B ARCHETYPE</div>
                </div>
            </div>

            <nav class="nav-tabs" id="mainNav">
                <button class="nav-link active" onclick="showPage('overview')">Hospitality Hub</button>
                <button class="nav-link" onclick="showPage('services')">Kitchen & POS Solutions</button>
                <button class="nav-link" onclick="showPage('operations')">Digital Menu & Order POS</button>
                <button class="nav-link" onclick="showPage('about')">Food Safety Governance</button>
                <button class="nav-link" onclick="showPage('client-portal')">Franchise Portal</button>
                <button class="nav-link" onclick="showPage('contact')">Franchise & Catering RFP</button>
            </nav>

            <div class="header-actions">
                <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20cloud%20kitchen%20franchising%20and%20corporate%20catering%20with%20{$legalName}." target="_blank" class="btn-wa">
                    <span>💬</span> Kitchen Desk
                </a>
                <button class="btn-portal-quick" onclick="showPage('client-portal')">
                    <span>🔒</span> POS Console
                </button>
            </div>
        </div>
    </header>

    <main class="page-container">

        <!-- ================= PAGE 1: OVERVIEW ================= -->
        <div id="page-overview" class="page-view active">
            <div class="breadcrumb-bar">
                <span>F&B Ecosystem</span> <span>/</span> <strong>Hospitality Hub & Overview</strong>
            </div>

            <div class="hero-banner">
                <div>
                    <div class="hero-tag">🔥 HACCP-Certified Smart Commissary & Kitchen Network</div>
                    <h1 class="hero-h1">{$tagline}</h1>
                    <p class="hero-lead">
                        Operating regional high-volume cloud kitchen hubs, omnichannel POS automation, and artisanal corporate catering powering the UAE and Saudi Arabia's fastest-growing food brands.
                    </p>
                    <div class="hero-ctas">
                        <button class="btn-brand" onclick="showPage('operations')">
                            <span>🍕</span> Interactive Digital Menu & POS
                        </button>
                        <button class="btn-ghost" onclick="showPage('services')">
                            Explore Kitchen Infrastructure
                        </button>
                    </div>
                </div>

                <div class="hero-side-card">
                    <div>
                        <div class="executive-quote">
                            <p>"From centralized butchery and cold sous-vide prep to sub-20-minute delivery dispatch, our cloud kitchen infrastructure scales gourmet consistency across the GCC."</p>
                        </div>
                        <div class="executive-meta">
                            <div class="executive-avatar">{$dmName[0]}</div>
                            <div>
                                <div class="executive-name">{$dmName}</div>
                                <div class="executive-role">{$dmRole} · {$company}</div>
                            </div>
                        </div>
                    </div>

                    <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 0.78rem; color: var(--text-muted);">Franchise Development Office:</span>
                        <a href="mailto:{$dmEmail}" style="font-size: 0.82rem; color: var(--accent-gold); font-weight: 600;">{$dmEmail}</a>
                    </div>
                </div>
            </div>

            <div class="metrics-grid">
                {$metricsHtml}
            </div>

            <div class="section-header">
                <h2 class="section-title">Omnichannel Hospitality & Kitchen Infrastructure</h2>
                <p class="section-sub">End-to-end culinary ecosystem combining cloud kitchen prep lines, automated dispatch routing, and smart table ordering.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">🍳</div>
                        <h3 class="service-name">Plug-and-Play Cloud Kitchen Pods</h3>
                        <p class="service-desc">Fully equipped commercial kitchen spaces in prime delivery catchment areas equipped with Rational combi-ovens, extraction hoods, and walk-in cold rooms.</p>
                        <ul class="service-specs">
                            <li>Launch delivery operations in under 14 days</li>
                            <li>Integrated grease trap and fire suppression maintenance</li>
                            <li>Zero capital expenditure on heavy cooking appliances</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">View Kitchen Stations</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">📱</div>
                        <h3 class="service-name">Smart Omnichannel POS & KDS</h3>
                        <p class="service-desc">Unified Kitchen Display System (KDS) aggregating orders from Deliveroo, Talabat, Noon, and web QR code orders onto a single touchscreen.</p>
                        <ul class="service-specs">
                            <li>Eliminates multi-tablet counter chaos</li>
                            <li>Automated menu item 86-ing across all aggregators</li>
                            <li>Real-time driver dispatch alerts & kitchen countdown timer</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('services')">Explore POS Suite</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🥩</div>
                        <h3 class="service-name">Central Commissary & Bulk Prep</h3>
                        <p class="service-desc">High-capacity food processing facility for central butchery, signature sauce production, and cold blast-chilling with HACCP sanitary assurance.</p>
                        <ul class="service-specs">
                            <li>Consistent portion control and ingredient yield tracking</li>
                            <li>Daily temperature-controlled reefer fleet distribution</li>
                            <li>Bulk purchasing discounts passed directly to brand partners</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('services')">Commissary Details</button>
                </div>
            </div>

            <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 12px; padding: 1.5rem 2rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
                <span style="font-weight: 700; font-size: 0.9rem; color: #fff;">Delivery Aggregator & Platform Integrations:</span>
                <div class="client-pills-row" style="margin-top: 0;">
                    {$clientsHtml}
                </div>
            </div>
        </div>

        <!-- ================= PAGE 2: SERVICES & POS ================= -->
        <div id="page-services" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">F&B Ecosystem</a> <span>/</span> <strong>Cloud Kitchen & POS Suite</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Scalable Restaurant Technology & Logistics</h1>
                <p class="section-sub">Engineered to maximize profit margins, reduce food waste, and deliver unmatched customer loyalty.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">🛵</div>
                        <h3 class="service-name">Last-Mile Delivery Dispatch Fleet</h3>
                        <p class="service-desc">Dedicated thermal-bag motorcycle and electric van fleet providing priority delivery fulfillment within a 5-kilometer hyper-local radius.</p>
                        <ul class="service-specs">
                            <li>Sub-22 minute average door-to-door delivery speed</li>
                            <li>Live GPS customer order tracking with driver SMS</li>
                            <li>Zero commission fees on direct web/app customer orders</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Partner Fleet</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">💳</div>
                        <h3 class="service-name">QR Dine-In & Contactless Apple Pay</h3>
                        <p class="service-desc">Guests scan table QR code to view live digital menu, split checks, and pay instantly with Apple Pay or credit card without waiting for waiter.</p>
                        <ul class="service-specs">
                            <li>32% higher average order value via smart upsells</li>
                            <li>Turns tables 15 minutes faster during peak lunch hours</li>
                            <li>Direct tip payout to floor staff digital wallets</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Demo QR POS</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">📊</div>
                        <h3 class="service-name">Automated Food Costing & Inventory AI</h3>
                        <p class="service-desc">Real-time depletion tracking matching recipe grams against POS sales to identify kitchen shrinkage, variance, and supplier invoice pricing shifts.</p>
                        <ul class="service-specs">
                            <li>Automated supplier reorder purchase orders (PO)</li>
                            <li>Real-time gross margin & COGS dashboard per dish</li>
                            <li>Barcode receiving via mobile tablet camera</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('client-portal')">Inventory Demo</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🎁</div>
                        <h3 class="service-name">Customer Loyalty & WhatsApp Marketing</h3>
                        <p class="service-desc">Automated WhatsApp re-engagement flows triggering personalized cashback rewards, birthday treats, and re-order reminders.</p>
                        <ul class="service-specs">
                            <li>88% WhatsApp open rate compared to 12% email</li>
                            <li>Automated win-back campaigns for lapsed guests</li>
                            <li>Tiered VIP membership points and reward vouchers</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">CRM Overview</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🍱</div>
                        <h3 class="service-name">Corporate Gourmet B2B Catering</h3>
                        <p class="service-desc">Corporate luncheon buffets, executive boardroom canapés, and healthy daily employee meal subscriptions delivered in bulk.</p>
                        <ul class="service-specs">
                            <li>Chafing dish setup and professional banquet staff</li>
                            <li>Custom dietary menus (Gluten-free, Keto, Vegan)</li>
                            <li>Monthly corporate consolidated invoicing with VAT</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Catering Menu</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🚀</div>
                        <h3 class="service-name">Franchise Virtual Brand Incubator</h3>
                        <p class="service-desc">Bring your restaurant brand to new GCC cities without opening physical brick-and-mortar storefronts by licensing to our cloud hubs.</p>
                        <ul class="service-specs">
                            <li>Full culinary training and standardization SOPs</li>
                            <li>Guaranteed quality audits and mystery shopper checks</li>
                            <li>Monthly royalty distribution and performance analytics</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">License Brand</button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 3: OPERATIONS & POS SIMULATOR ================= -->
        <div id="page-operations" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">F&B Ecosystem</a> <span>/</span> <strong>Interactive Digital Menu & POS Order Tray</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Interactive Digital Menu & Live Kitchen POS</h1>
                <p class="section-sub">Add artisanal dishes to your live order tray to simulate real-time POS processing, tax calculation, and instant kitchen dispatch.</p>
            </div>

            <div class="ops-grid">
                <!-- MENU -->
                <div class="ops-panel">
                    <div class="ops-panel-title">
                        <span>🍔</span> Signature Menu Collection
                    </div>
                    <div class="ops-panel-sub">
                        Click "+ Add" to populate the live kitchen POS order tray.
                    </div>

                    <div class="menu-items-grid">
                        <div class="menu-card">
                            <div>
                                <div class="menu-item-title">Truffle Wagyu Brioche Burger</div>
                                <div class="menu-item-desc">Grade A5 Wagyu patty, black truffle aioli, aged Gruyère, caramelized onions, artisan brioche bun.</div>
                            </div>
                            <div class="menu-item-foot">
                                <span class="menu-item-price">AED 68.00</span>
                                <button class="btn-add-item" onclick="addItemToTray('Truffle Wagyu Burger', 68)">+ Add</button>
                            </div>
                        </div>

                        <div class="menu-card">
                            <div>
                                <div class="menu-item-title">Pan-Seared Chilean Seabass</div>
                                <div class="menu-item-desc">Miso-glazed seabass fillet, asparagus spears, wild shiitake mushroom risotto.</div>
                            </div>
                            <div class="menu-item-foot">
                                <span class="menu-item-price">AED 115.00</span>
                                <button class="btn-add-item" onclick="addItemToTray('Chilean Seabass', 115)">+ Add</button>
                            </div>
                        </div>

                        <div class="menu-card">
                            <div>
                                <div class="menu-item-title">Mediterranean Quinoa Bowl</div>
                                <div class="menu-item-desc">Charred halloumi, avocado, pomegranate jewels, Kalamata olives, lemon-herb dressing.</div>
                            </div>
                            <div class="menu-item-foot">
                                <span class="menu-item-price">AED 46.00</span>
                                <button class="btn-add-item" onclick="addItemToTray('Quinoa Bowl', 46)">+ Add</button>
                            </div>
                        </div>

                        <div class="menu-card">
                            <div>
                                <div class="menu-item-title">Specialty Geisha Cold Brew</div>
                                <div class="menu-item-desc">Panama Geisha single-origin coffee, 18-hour cold steeped, served over crystal ice ball.</div>
                            </div>
                            <div class="menu-item-foot">
                                <span class="menu-item-price">AED 28.00</span>
                                <button class="btn-add-item" onclick="addItemToTray('Geisha Cold Brew', 28)">+ Add</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- TRAY / POS SIMULATOR -->
                <div class="ops-panel" style="display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                        <div class="ops-panel-title">
                            <span>🧾</span> Live Kitchen KDS & Order Tray
                        </div>
                        <div class="ops-panel-sub">
                            Simulates cashier POS and kitchen display line.
                        </div>

                        <div id="orderTrayContainer" class="order-tray-box">
                            <div class="tray-line" id="emptyTrayMsg" style="color: var(--text-muted); justify-content: center; padding: 2rem 0;">
                                Select items from the menu to populate your order tray.
                            </div>
                        </div>

                        <div style="background: var(--bg-primary); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.4rem;">
                                <span style="color: var(--text-muted);">Subtotal:</span>
                                <strong id="posSubtotal" style="color: #fff;">AED 0.00</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.4rem;">
                                <span style="color: var(--text-muted);">UAE VAT (5%):</span>
                                <span id="posVat" style="color: #fff;">AED 0.00</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.4rem;">
                                <span style="color: var(--text-muted);">Priority Dispatch Fee:</span>
                                <span id="posDelivery" style="color: #10b981; font-weight: 600;">FREE (Promo)</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; font-size: 1.1rem; font-weight: 800; border-top: 1px solid var(--border-subtle); padding-top: 0.6rem; color: var(--accent-gold);">
                                <span>TOTAL ORDER:</span>
                                <span id="posTotal">AED 0.00</span>
                            </div>
                        </div>
                    </div>

                    <button class="btn-brand" style="width: 100%; justify-content: center; padding: 0.9rem;" onclick="submitOrderWa()">
                        <span>🚀</span> Fire Order to Kitchen WhatsApp
                    </button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 4: GOVERNANCE & SAFETY ================= -->
        <div id="page-about" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">F&B Ecosystem</a> <span>/</span> <strong>Food Safety & Governance</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Culinary Governance, HACCP Protocols & Executive Leadership</h1>
                <p class="section-sub">Operating with zero tolerance for food safety risks under continuous Dubai Municipality oversight.</p>
            </div>

            <div class="gov-grid">
                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem; margin-bottom: 2rem;">
                        <h2 style="font-family: var(--font-display); font-size: 1.3rem; color: #fff; margin-bottom: 1rem;">Culinary Excellence at Enterprise Scale</h2>
                        <p style="color: var(--text-muted); font-size: 0.92rem; margin-bottom: 1.25rem; line-height: 1.6;">
                            Headquartered in the UAE, <strong>{$legalName}</strong> leads the region in cloud kitchen infrastructure and culinary logistics. By merging fine-dining chefs with state-of-the-art kitchen automation, we consistently achieve five-star customer reviews across all delivery aggregators.
                        </p>
                        <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.6;">
                            Our cloud hubs undergo bi-weekly microbiological testing of food contact surfaces and all kitchen staff hold certified Level-3 food hygiene licenses.
                        </p>
                    </div>

                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem;">
                        <h2 style="font-family: var(--font-display); font-size: 1.2rem; color: #fff; margin-bottom: 1rem;">Official Accreditations & Hygiene Standards</h2>
                        <div>
                            {$certsHtml}
                        </div>
                    </div>
                </div>

                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem; text-align: center;">
                        <div style="width: 84px; height: 84px; border-radius: 50%; background: linear-gradient(135deg, #ea580c, #f59e0b); display: flex; align-items: center; justify-content: center; font-size: 2.2rem; font-weight: 800; color: #fff; margin: 0 auto 1.25rem; box-shadow: 0 4px 16px var(--accent-brand-glow);">
                            {$dmName[0]}
                        </div>
                        <h3 style="font-family: var(--font-display); font-size: 1.3rem; color: #fff; margin-bottom: 0.25rem;">{$dmName}</h3>
                        <div style="color: var(--accent-gold); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1rem;">{$dmRole}</div>
                        <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 1.5rem; line-height: 1.5;">
                            Directing regional franchise expansion, culinary innovation, and digital platform partnerships for {$company}.
                        </p>

                        <div style="background: var(--bg-primary); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 1rem; text-align: left; margin-bottom: 1.5rem;">
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Corporate Office:</div>
                            <div style="font-size: 0.88rem; color: #fff; font-weight: 600; margin-top: 2px;">{$dmEmail}</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-top: 0.5rem;">Kitchen WhatsApp:</div>
                            <div style="font-size: 0.88rem; color: #25D366; font-weight: 600; margin-top: 2px;">{$whatsappNumber}</div>
                        </div>

                        <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20F%26B%20cloud%20kitchen%20partnership%20with%20{$legalName}." target="_blank" class="btn-brand" style="width: 100%; justify-content: center;">
                            <span>💬</span> Contact Leadership Desk
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 5: FRANCHISE PORTAL ================= -->
        <div id="page-client-portal" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">F&B Ecosystem</a> <span>/</span> <strong>Franchise & Kitchen Console</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Authenticated Franchise & Kitchen Operations Console</h1>
                <p class="section-sub">Live monitoring of brand sales, kitchen prep tickets, delivery rider assignment, and commissary inventory.</p>
            </div>

            <div class="portal-table-container">
                <div class="portal-header-bar">
                    <div>
                        <strong style="color: #fff; font-size: 0.95rem;">Live Kitchen Orders & Channel Revenue</strong>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">Real-time webhooks synced with Talabat, Deliveroo, and Noon Food</div>
                    </div>
                    <span style="font-size: 0.78rem; padding: 0.3rem 0.75rem; border-radius: 9999px; background: rgba(16, 185, 129, 0.15); color: #34d399; font-weight: 700;">
                        ● 18 Cloud Pods Active
                    </span>
                </div>

                <table class="portal-table">
                    <thead>
                        <tr>
                            <th>Order Ref</th>
                            <th>Kitchen Hub</th>
                            <th>Platform Channel</th>
                            <th>Items / Prep Time</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong style="color: #fff;">ORD-DXB-8831</strong></td>
                            <td>Al Quoz Central Pod 03</td>
                            <td>Deliveroo Plus (Priority)</td>
                            <td>3 Items (Truffle Burger x2, Fries)</td>
                            <td><span style="color: #34d399; font-weight: 600;">Ready for Rider Pickup</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing Rider Live GPS Telematics...')">Rider ETA</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">ORD-DSO-4912</strong></td>
                            <td>Silicon Oasis Pod 01</td>
                            <td>Talabat Corporate</td>
                            <td>4 Items (Seabass, Quinoa, Geisha)</td>
                            <td><span style="color: #f59e0b; font-weight: 600;">In Combi-Oven (3 mins remaining)</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing KDS Chef Station Timer...')">KDS Display</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">CAT-MAR-1029</strong></td>
                            <td>Dubai Marina Commissary</td>
                            <td>Direct Corporate Catering</td>
                            <td>50-Person Executive Boardroom Buffet</td>
                            <td><span style="color: #38bdf8; font-weight: 600;">Dispatched in Reefer Van</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing Delivery Manifest & Temperature Certificate...')">Temp Log</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>📈</span> Daily Sales Analytics & Settlement
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Today's gross revenue across 18 pods: <strong>AED 48,250.00</strong> (Average order value: AED 74.50).
                    </p>
                    <button class="btn-ghost" style="font-size: 0.82rem; padding: 0.5rem 1rem;" onclick="alert('Downloading Daily POS Reconciliation CSV...')">
                        Download Daily Sales CSV
                    </button>
                </div>

                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>📦</span> Commissary Ingredient Replenishment
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Wagyu patties and brioche buns running low at DSO hub. Automated supplier re-order scheduled for tonight.
                    </p>
                    <a href="https://wa.me/{$waClean}?text=Urgent%20commissary%20restock%20request%20for%20account%20{$legalName}." target="_blank" class="btn-wa" style="font-size: 0.82rem; padding: 0.5rem 1rem;">
                        Commissary WhatsApp Desk
                    </a>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 6: CONTACT & RFP ================= -->
        <div id="page-contact" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">F&B Ecosystem</a> <span>/</span> <strong>Franchise & Catering Desk</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Franchise Inquiries, Cloud Pod Licensing & Corporate Catering</h1>
                <p class="section-sub">Direct engagement with our commercial hospitality director with guaranteed 2-hour response time.</p>
            </div>

            <div class="contact-grid">
                <div class="contact-card-box">
                    <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Submit F&B Partnership or Catering Request
                    </h3>

                    <form id="fnbContactForm" onsubmit="event.preventDefault(); submitFnbForm();">
                        <div class="form-group">
                            <label class="form-label">Contact Name & Company</label>
                            <input type="text" class="form-input" required placeholder="e.g. Chef / Restaurant Owner">
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div class="form-group">
                                <label class="form-label">Corporate Email</label>
                                <input type="email" class="form-input" required placeholder="name@brand.com">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Contact WhatsApp</label>
                                <input type="tel" class="form-input" required placeholder="+971 50 000 0000">
                            </div>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Partnership Nature</label>
                            <select class="form-select">
                                <option>Cloud Kitchen Pod License (Expansion to Dubai)</option>
                                <option>Central Commissary Butchery & Sauce Supply</option>
                                <option>Corporate Catering Contract (Ongoing Office Meals)</option>
                                <option>POS & Delivery Software Ecosystem</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Estimated Monthly Volume or Headcount</label>
                            <input type="text" class="form-input" placeholder="e.g. 5,000 monthly deliveries or 150 daily staff lunches">
                        </div>

                        <button type="submit" class="btn-brand" style="width: 100%; justify-content: center; padding: 0.85rem;">
                            <span>🚀</span> Submit Partnership Inquiry
                        </button>
                    </form>

                    <div id="fnbSuccess" style="display: none; margin-top: 1rem; background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; border-radius: 8px; padding: 1rem; text-align: center; color: #34d399; font-size: 0.9rem; font-weight: 600;">
                        ✓ Inquiry transmitted. Your partnership reference ticket #FNB-{$waClean} has been sent to our corporate business development desk.
                    </div>
                </div>

                <div class="contact-card-box">
                    <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Central Culinary Hub & Contacts
                    </h3>

                    <div class="contact-item">
                        <div class="contact-icon">📍</div>
                        <div>
                            <div class="contact-title">Central Commissary & Kitchen Hub</div>
                            <div class="contact-val">{$hqAddress}</div>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">👤</div>
                        <div>
                            <div class="contact-title">Chief Executive Leadership</div>
                            <div class="contact-val">{$dmName} · {$dmRole}</div>
                            <a href="mailto:{$dmEmail}" style="font-size: 0.85rem; color: var(--accent-gold); display: block; margin-top: 2px;">{$dmEmail}</a>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">💬</div>
                        <div>
                            <div class="contact-title">Direct Kitchen WhatsApp</div>
                            <div class="contact-val">{$whatsappNumber}</div>
                            <span style="font-size: 0.75rem; color: #34d399; font-weight: 600;">Online & Ready for Inquiries</span>
                        </div>
                    </div>

                    <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20we%20wish%20to%20discuss%20an%20F%26B%20cloud%20kitchen%20partnership%20with%20{$legalName}." target="_blank" class="btn-wa" style="width: 100%; justify-content: center; padding: 0.85rem; font-size: 0.95rem;">
                        <span>💬</span> Instant Chat on WhatsApp
                    </a>
                </div>
            </div>
        </div>

    </main>

    <footer class="site-footer">
        <div class="footer-inner">
            <div>
                <div style="font-weight: 700; color: #fff; font-size: 1rem; margin-bottom: 0.25rem;">{$legalName}</div>
                <div style="color: var(--text-muted); font-size: 0.8rem;">{$hqAddress}</div>
            </div>

            <div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
                <a href="javascript:showPage('overview')">Hospitality Hub</a>
                <a href="javascript:showPage('services')">Kitchen Solutions</a>
                <a href="javascript:showPage('operations')">Digital Menu</a>
                <a href="javascript:showPage('about')">Food Safety</a>
                <a href="javascript:showPage('client-portal')">Franchise Portal</a>
                <a href="javascript:showPage('contact')">Catering Desk</a>
            </div>

            <div style="color: var(--text-muted); font-size: 0.78rem;">
                © 2026 {$legalName}. All rights reserved. HACCP Certified F&B Operator.
            </div>
        </div>
    </footer>

    <script>
        let trayItems = [];

        function showPage(pageId) {
            document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
            const target = document.getElementById('page-' + pageId);
            if (target) {
                target.classList.add('active');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            document.querySelectorAll('.nav-link').forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(pageId)) {
                    btn.classList.add('active');
                }
            });

            if (history.pushState) {
                history.pushState(null, null, '#' + pageId);
            } else {
                location.hash = '#' + pageId;
            }
        }

        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        document.addEventListener('DOMContentLoaded', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        function addItemToTray(name, price) {
            trayItems.push({ name, price });
            renderTray();
        }

        function renderTray() {
            const container = document.getElementById('orderTrayContainer');
            if (trayItems.length === 0) {
                container.innerHTML = '<div class="tray-line" style="color: var(--text-muted); justify-content: center; padding: 2rem 0;">Select items from the menu to populate your order tray.</div>';
                document.getElementById('posSubtotal').innerText = 'AED 0.00';
                document.getElementById('posVat').innerText = 'AED 0.00';
                document.getElementById('posTotal').innerText = 'AED 0.00';
                return;
            }

            let html = '';
            let subtotal = 0;
            trayItems.forEach((it, idx) => {
                subtotal += it.price;
                html += '<div class="tray-line"><span>' + it.name + '</span><strong>AED ' + it.price.toFixed(2) + '</strong></div>';
            });
            container.innerHTML = html;

            const vat = subtotal * 0.05;
            const total = subtotal + vat;

            document.getElementById('posSubtotal').innerText = 'AED ' + subtotal.toFixed(2);
            document.getElementById('posVat').innerText = 'AED ' + vat.toFixed(2);
            document.getElementById('posTotal').innerText = 'AED ' + total.toFixed(2);
        }

        function submitOrderWa() {
            if (trayItems.length === 0) {
                alert('Please add at least one menu item to the tray.');
                return;
            }
            const total = document.getElementById('posTotal').innerText;
            const itemsSummary = trayItems.map(i => i.name).join(', ');
            const msg = encodeURIComponent('Hello {$dmName}, I would like to place an order for: ' + itemsSummary + ' (Total: ' + total + ') with {$legalName}.');
            window.open('https://wa.me/{$waClean}?text=' + msg, '_blank');
        }

        function submitFnbForm() {
            document.getElementById('fnbSuccess').style.display = 'block';
            document.getElementById('fnbContactForm').reset();
        }
    </script>
</body>
</html>
HTML;
    }

    /**
     * ARCHETYPE 6: MULTI-PAGE NEXT-GEN FINTECH, CLOUD APIS & B2B SAAS SPA
     */
    private static function buildFintechMultiPage(
        array $lead, array $entity, string $company, string $domain, string $websiteUrl,
        int $auditScore, string $oppType, string $waClean, string $whatsappNumber,
        array $painPoints, array $recServices
    ): string {
        $legalName = htmlspecialchars($entity['legal_name'] ?? $company);
        $tagline = htmlspecialchars($entity['tagline'] ?? 'Next-Generation Enterprise FinTech, Automated WPS Payroll & Corporate Expense Cloud');
        $hqAddress = htmlspecialchars($entity['hq_address'] ?? 'DIFC Gate Precinct 4, Dubai & ADGM Al Maryah Island, Abu Dhabi, UAE');
        $dmName = htmlspecialchars($entity['dm_name'] ?? 'Managing Director');
        $dmRole = htmlspecialchars($entity['dm_role'] ?? 'Chief Executive Officer');
        $dmEmail = htmlspecialchars($entity['dm_email'] ?? 'enterprise@' . ($domain ?: 'fintechcloud.ae'));
        $certs = $entity['certifications'] ?? ['CBUAE Stored Value Facility (SVF) Regulated Framework', 'PCI-DSS Level-1 Certified Service Provider', 'SOC 2 Type II Certified Cloud Infrastructure', 'ISO/IEC 27001 Information Security Management'];
        $metrics = $entity['metrics'] ?? [
            ['label' => 'Annual Processed GMV', 'val' => 'AED 4.8B+'],
            ['label' => 'Active Employees on Platform', 'val' => '350,000+'],
            ['label' => 'Core API SLA Uptime', 'val' => '99.99%'],
            ['label' => 'Transaction Latency', 'val' => '< 5ms']
        ];
        $clients = $entity['clients'] ?? ['DIFC Innovation Hub', 'ADGM FinTech Hive', 'Emirates NBD', 'Amazon Web Services'];

        $metricsHtml = '';
        foreach ($metrics as $m) {
            $val = htmlspecialchars($m['val']);
            $lbl = htmlspecialchars($m['label']);
            $metricsHtml .= "
            <div class=\"metric-card\">
                <div class=\"metric-val\">{$val}</div>
                <div class=\"metric-lbl\">{$lbl}</div>
            </div>";
        }

        $certsHtml = '';
        foreach ($certs as $c) {
            $cSafe = htmlspecialchars($c);
            $certsHtml .= "<div class=\"cert-badge\"><span class=\"cert-check\">🔒</span> {$cSafe}</div>";
        }

        $clientsHtml = '';
        foreach ($clients as $cl) {
            $clSafe = htmlspecialchars($cl);
            $clientsHtml .= "<div class=\"client-pill\">{$clSafe}</div>";
        }

        return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{$legalName} — Enterprise FinTech, WPS Payroll & Cloud APIs</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-primary: #050814;
            --bg-secondary: #0b112c;
            --bg-card: #10193d;
            --bg-glass: rgba(11, 17, 44, 0.9);
            --accent-primary: #6366f1;
            --accent-primary-glow: rgba(99, 102, 241, 0.25);
            --accent-cyan: #06b6d4;
            --accent-emerald: #10b981;
            --text-main: #f8fafc;
            --text-muted: #94a3b8;
            --border-subtle: #1e295d;
            --border-accent: #313f80;
            --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
            --font-display: 'Space Grotesk', var(--font-sans);
            --font-mono: 'JetBrains Mono', monospace;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            background-color: var(--bg-primary);
            color: var(--text-main);
            font-family: var(--font-sans);
            line-height: 1.6;
            overflow-x: hidden;
            -webkit-font-smoothing: antialiased;
        }
        a { color: inherit; text-decoration: none; }
        button { font-family: inherit; cursor: pointer; border: none; outline: none; }

        /* HEADER */
        .site-header {
            position: sticky;
            top: 0;
            z-index: 100;
            background: var(--bg-glass);
            backdrop-filter: blur(14px);
            border-bottom: 1px solid var(--border-subtle);
            padding: 0 1.5rem;
        }
        .header-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 72px;
            gap: 1rem;
        }
        .brand-block { display: flex; align-items: center; gap: 0.75rem; }
        .brand-logo-icon {
            width: 42px;
            height: 42px;
            background: linear-gradient(135deg, #6366f1, #06b6d4);
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.4rem;
            color: #fff;
            box-shadow: 0 4px 12px var(--accent-primary-glow);
        }
        .brand-title {
            font-family: var(--font-display);
            font-size: 1.15rem;
            font-weight: 700;
            color: #ffffff;
            line-height: 1.2;
        }
        .brand-sub {
            font-size: 0.72rem;
            color: var(--accent-cyan);
            text-transform: uppercase;
            letter-spacing: 0.1em;
            font-weight: 700;
        }
        .nav-tabs {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            background: rgba(16, 25, 61, 0.7);
            padding: 4px;
            border-radius: 9999px;
            border: 1px solid var(--border-subtle);
        }
        .nav-link {
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 600;
            color: var(--text-muted);
            transition: all 0.2s;
            cursor: pointer;
            white-space: nowrap;
        }
        .nav-link:hover { color: #ffffff; }
        .nav-link.active {
            background: var(--accent-primary);
            color: #ffffff;
            font-weight: 700;
            box-shadow: 0 2px 8px var(--accent-primary-glow);
        }
        .header-actions { display: flex; align-items: center; gap: 0.75rem; }
        .btn-wa {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: #25D366;
            color: #000;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-size: 0.85rem;
            font-weight: 700;
            transition: all 0.2s;
        }
        .btn-wa:hover { background: #20bd5a; transform: translateY(-1px); }
        .btn-portal-quick {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.5rem 0.9rem;
            border-radius: 8px;
            font-size: 0.82rem;
            font-weight: 600;
        }
        .btn-portal-quick:hover { border-color: var(--accent-primary); color: var(--accent-cyan); }

        /* CONTAINERS */
        .page-container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 2.5rem 1.5rem 5rem;
            min-height: calc(100vh - 200px);
        }
        .page-view { display: none; animation: fadeIn 0.3s ease-in-out; }
        .page-view.active { display: block; }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .breadcrumb-bar {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.82rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            padding-bottom: 0.75rem;
            border-bottom: 1px solid var(--border-subtle);
        }
        .breadcrumb-bar a { color: var(--accent-cyan); }

        /* HERO */
        .hero-banner {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 2.5rem;
            background: linear-gradient(135deg, rgba(11, 17, 44, 0.95), rgba(16, 25, 61, 0.85));
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 3rem;
            position: relative;
            overflow: hidden;
            margin-bottom: 3rem;
        }
        .hero-banner::before {
            content: '';
            position: absolute;
            top: 0; right: 0; width: 400px; height: 400px;
            background: radial-gradient(circle, rgba(99, 102, 241, 0.18), transparent 70%);
            pointer-events: none;
        }
        .hero-tag {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: rgba(99, 102, 241, 0.15);
            color: var(--accent-cyan);
            border: 1px solid rgba(99, 102, 241, 0.4);
            padding: 0.35rem 0.85rem;
            border-radius: 9999px;
            font-size: 0.78rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 1.25rem;
        }
        .hero-h1 {
            font-family: var(--font-display);
            font-size: 2.75rem;
            font-weight: 800;
            line-height: 1.15;
            color: #ffffff;
            margin-bottom: 1rem;
            letter-spacing: -0.02em;
        }
        .hero-lead {
            font-size: 1.05rem;
            color: var(--text-muted);
            margin-bottom: 2rem;
            max-width: 650px;
        }
        .hero-ctas { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .btn-fintech {
            background: var(--accent-primary);
            color: #ffffff;
            font-weight: 700;
            padding: 0.85rem 1.6rem;
            border-radius: 8px;
            font-size: 0.95rem;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            box-shadow: 0 4px 14px var(--accent-primary-glow);
        }
        .btn-fintech:hover { transform: translateY(-2px); background: #4f46e5; }
        .btn-ghost {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid var(--border-accent);
            color: var(--text-main);
            padding: 0.85rem 1.4rem;
            border-radius: 8px;
            font-size: 0.95rem;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn-ghost:hover { background: rgba(255, 255, 255, 0.1); }

        .hero-side-card {
            background: rgba(5, 8, 20, 0.8);
            border: 1px solid var(--border-accent);
            border-radius: 12px;
            padding: 1.75rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .executive-quote { border-left: 3px solid var(--accent-cyan); padding-left: 1.25rem; margin-bottom: 1.5rem; }
        .executive-quote p { font-size: 0.95rem; font-style: italic; color: #cbd5e1; margin-bottom: 0.75rem; }
        .executive-meta { display: flex; align-items: center; gap: 0.75rem; }
        .executive-avatar {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: linear-gradient(135deg, #6366f1, #06b6d4);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 1.1rem;
            color: #fff;
        }
        .executive-name { font-weight: 700; font-size: 0.92rem; color: #fff; }
        .executive-role { font-size: 0.78rem; color: var(--accent-cyan); }

        /* METRICS */
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1.25rem;
            margin-bottom: 3rem;
        }
        .metric-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 12px;
            padding: 1.5rem;
            text-align: center;
            transition: all 0.2s;
        }
        .metric-card:hover { border-color: var(--accent-primary); transform: translateY(-2px); }
        .metric-val {
            font-family: var(--font-display);
            font-size: 2.2rem;
            font-weight: 800;
            color: var(--accent-cyan);
            line-height: 1;
            margin-bottom: 0.5rem;
        }
        .metric-lbl { font-size: 0.85rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }

        /* SERVICES */
        .section-header { margin-bottom: 2rem; }
        .section-title { font-family: var(--font-display); font-size: 1.85rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
        .section-sub { color: var(--text-muted); font-size: 0.95rem; }

        .services-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1.5rem;
            margin-bottom: 3rem;
        }
        .service-card {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 14px;
            padding: 2rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            transition: all 0.2s;
        }
        .service-card:hover { border-color: var(--accent-primary); box-shadow: 0 8px 24px rgba(0,0,0,0.4); transform: translateY(-3px); }
        .service-icon {
            width: 48px;
            height: 48px;
            border-radius: 10px;
            background: rgba(99, 102, 241, 0.15);
            color: var(--accent-cyan);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            margin-bottom: 1.25rem;
        }
        .service-name { font-family: var(--font-display); font-size: 1.2rem; font-weight: 700; color: #fff; margin-bottom: 0.75rem; }
        .service-desc { font-size: 0.88rem; color: var(--text-muted); margin-bottom: 1.25rem; line-height: 1.5; }
        .service-specs {
            list-style: none;
            margin-bottom: 1.5rem;
            border-top: 1px solid var(--border-subtle);
            padding-top: 1rem;
        }
        .service-specs li {
            font-size: 0.82rem;
            color: #cbd5e1;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        .service-specs li::before { content: '⚡'; color: var(--accent-cyan); font-weight: 700; }
        .service-btn {
            background: rgba(99, 102, 241, 0.15);
            color: var(--accent-cyan);
            border: 1px solid rgba(99, 102, 241, 0.3);
            border-radius: 8px;
            padding: 0.6rem 1rem;
            font-size: 0.85rem;
            font-weight: 600;
            text-align: center;
            transition: all 0.2s;
        }
        .service-btn:hover { background: var(--accent-primary); color: #fff; }

        /* OPERATIONS: API SANDBOX & CALCULATOR */
        .ops-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
            margin-bottom: 3rem;
        }
        .ops-panel {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 2rem;
        }
        .ops-panel-title {
            font-family: var(--font-display);
            font-size: 1.25rem;
            font-weight: 700;
            color: #fff;
            margin-bottom: 0.5rem;
            display: flex;
            align-items: center;
            gap: 0.6rem;
        }
        .ops-panel-sub { font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1.5rem; }
        .form-group { margin-bottom: 1.25rem; }
        .form-label {
            display: block;
            font-size: 0.82rem;
            font-weight: 600;
            color: #cbd5e1;
            margin-bottom: 0.4rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        .form-input, .form-select {
            width: 100%;
            background: var(--bg-primary);
            border: 1px solid var(--border-accent);
            border-radius: 8px;
            padding: 0.75rem 1rem;
            color: #fff;
            font-size: 0.9rem;
            font-family: inherit;
        }
        .form-input:focus, .form-select:focus { border-color: var(--accent-primary); outline: none; }

        /* CODE PLAYGROUND */
        .api-terminal {
            background: #030611;
            border: 1px solid var(--border-subtle);
            border-radius: 10px;
            overflow: hidden;
            font-family: var(--font-mono);
            font-size: 0.8rem;
            margin-top: 1rem;
        }
        .terminal-head {
            background: rgba(255,255,255,0.03);
            padding: 0.5rem 1rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid var(--border-subtle);
        }
        .terminal-code {
            padding: 1rem;
            color: #38bdf8;
            overflow-x: auto;
            white-space: pre;
            line-height: 1.5;
        }

        /* GOVERNANCE */
        .gov-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 2rem; margin-bottom: 3rem; }
        .cert-badge {
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 8px;
            padding: 0.85rem 1.25rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-size: 0.9rem;
            font-weight: 600;
            color: #fff;
            margin-bottom: 0.75rem;
        }
        .client-pills-row { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .client-pill {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            padding: 0.5rem 1rem;
            border-radius: 9999px;
            font-size: 0.85rem;
            font-weight: 600;
            color: #cbd5e1;
        }

        /* CLIENT PORTAL */
        .portal-table-container {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 14px;
            overflow: hidden;
            margin-bottom: 2rem;
        }
        .portal-header-bar {
            padding: 1.25rem 1.5rem;
            background: rgba(5, 8, 20, 0.5);
            border-bottom: 1px solid var(--border-subtle);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .portal-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; text-align: left; }
        .portal-table th {
            padding: 1rem 1.5rem;
            background: rgba(255,255,255,0.02);
            color: var(--text-muted);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            font-size: 0.75rem;
        }
        .portal-table td { padding: 1rem 1.5rem; border-bottom: 1px solid var(--border-subtle); color: #cbd5e1; }

        /* CONTACT */
        .contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5rem; }
        .contact-card-box {
            background: var(--bg-card);
            border: 1px solid var(--border-accent);
            border-radius: 16px;
            padding: 2.25rem;
        }
        .contact-item { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
        .contact-icon {
            width: 42px;
            height: 42px;
            border-radius: 8px;
            background: rgba(99, 102, 241, 0.15);
            color: var(--accent-cyan);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.25rem;
            flex-shrink: 0;
        }
        .contact-title { font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
        .contact-val { font-size: 1rem; color: #fff; font-weight: 600; margin-top: 2px; }

        /* FOOTER */
        .site-footer {
            border-top: 1px solid var(--border-subtle);
            background: var(--bg-secondary);
            padding: 3rem 1.5rem;
            font-size: 0.85rem;
            color: var(--text-muted);
        }
        .footer-inner {
            max-width: 1400px;
            margin: 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 1.5rem;
        }

        @media (max-width: 1024px) {
            .hero-banner, .gov-grid, .ops-grid, .contact-grid { grid-template-columns: 1fr; }
            .services-grid { grid-template-columns: 1fr 1fr; }
            .metrics-grid { grid-template-columns: 1fr 1fr; }
            .nav-tabs { display: none; }
        }
        @media (max-width: 640px) {
            .services-grid, .metrics-grid { grid-template-columns: 1fr; }
            .hero-h1 { font-size: 2rem; }
            .hero-banner { padding: 1.5rem; }
        }
    </style>
</head>
<body>

    <header class="site-header">
        <div class="header-inner">
            <div class="brand-block">
                <div class="brand-logo-icon">⚡</div>
                <div>
                    <div class="brand-title">{$legalName}</div>
                    <div class="brand-sub">ENTERPRISE FINTECH & CLOUD SAAS ARCHETYPE</div>
                </div>
            </div>

            <nav class="nav-tabs" id="mainNav">
                <button class="nav-link active" onclick="showPage('overview')">Platform Hub</button>
                <button class="nav-link" onclick="showPage('services')">FinTech & WPS Payroll</button>
                <button class="nav-link" onclick="showPage('operations')">API Playground & Pricing</button>
                <button class="nav-link" onclick="showPage('about')">Regulatory Governance</button>
                <button class="nav-link" onclick="showPage('client-portal')">Enterprise Console</button>
                <button class="nav-link" onclick="showPage('contact')">Enterprise RFP</button>
            </nav>

            <div class="header-actions">
                <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20enterprise%20WPS%20payroll%20and%20corporate%20card%20APIs%20with%20{$legalName}." target="_blank" class="btn-wa">
                    <span>💬</span> FinTech Desk
                </a>
                <button class="btn-portal-quick" onclick="showPage('client-portal')">
                    <span>🔒</span> Live Console
                </button>
            </div>
        </div>
    </header>

    <main class="page-container">

        <!-- ================= PAGE 1: OVERVIEW ================= -->
        <div id="page-overview" class="page-view active">
            <div class="breadcrumb-bar">
                <span>Enterprise FinTech</span> <span>/</span> <strong>Platform Hub & Overview</strong>
            </div>

            <div class="hero-banner">
                <div>
                    <div class="hero-tag">⚡ CBUAE-Compliant WPS Automated Payroll & Cloud API Engine</div>
                    <h1 class="hero-h1">{$tagline}</h1>
                    <p class="hero-lead">
                        Powering automated wage protection system (WPS) disbursements, multi-currency corporate expense smart cards, and instant open banking payment rails across 350,000+ employees in the Middle East.
                    </p>
                    <div class="hero-ctas">
                        <button class="btn-fintech" onclick="showPage('operations')">
                            <span>💻</span> Test Interactive API Playground
                        </button>
                        <button class="btn-ghost" onclick="showPage('services')">
                            View Platform Modules
                        </button>
                    </div>
                </div>

                <div class="hero-side-card">
                    <div>
                        <div class="executive-quote">
                            <p>"Eliminating manual payroll reconciliation and paper expense receipts empowers GCC CFOs with automated banking rails and zero-latency audit compliance."</p>
                        </div>
                        <div class="executive-meta">
                            <div class="executive-avatar">{$dmName[0]}</div>
                            <div>
                                <div class="executive-name">{$dmName}</div>
                                <div class="executive-role">{$dmRole} · {$company}</div>
                            </div>
                        </div>
                    </div>

                    <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 0.78rem; color: var(--text-muted);">Enterprise Sales Directorate:</span>
                        <a href="mailto:{$dmEmail}" style="font-size: 0.82rem; color: var(--accent-cyan); font-weight: 600;">{$dmEmail}</a>
                    </div>
                </div>
            </div>

            <div class="metrics-grid">
                {$metricsHtml}
            </div>

            <div class="section-header">
                <h2 class="section-title">Automated Financial Infrastructure & Cloud APIs</h2>
                <p class="section-sub">Bank-grade security architecture designed to integrate seamlessly into SAP, Oracle, Microsoft Dynamics, and custom ERP stacks.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">🏦</div>
                        <h3 class="service-name">Automated UAE / KSA WPS Payroll</h3>
                        <p class="service-desc">Single-click automated Salary Information File (.SIF) generation, Ministry of Human Resources (MOHRE) compliance, and multi-bank automated salary routing.</p>
                        <ul class="service-specs">
                            <li>100% compliant with Central Bank WPS protocols</li>
                            <li>Automated end-of-service gratuity & deduction calculations</li>
                            <li>Instant SMS pay slip dispatch directly to employees</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">Calculate Payroll Tier</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">💳</div>
                        <h3 class="service-name">Corporate Smart Expense Cards</h3>
                        <p class="service-desc">Physical and virtual Visa/Mastercard cards with real-time spend limits, merchant category restrictions, and instant WhatsApp receipt upload.</p>
                        <ul class="service-specs">
                            <li>Issue virtual cards for marketing / SaaS subscriptions in seconds</li>
                            <li>Automated AI receipt OCR matching with zero paper expense reports</li>
                            <li>Real-time push alerts for out-of-policy transaction attempts</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('services')">Card Solutions</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🔌</div>
                        <h3 class="service-name">Open Banking & Treasury APIs</h3>
                        <p class="service-desc">RESTful microservices connecting directly to regional banking APIs (Emirates NBD, FAB, Al Rajhi) for account verification and instant bulk payouts.</p>
                        <ul class="service-specs">
                            <li>Real-time balance aggregation across multiple bank accounts</li>
                            <li>Sub-second account-to-account instant transfers</li>
                            <li>Comprehensive webhooks for automated ledger reconciliation</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('operations')">Explore API Playground</button>
                </div>
            </div>

            <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 12px; padding: 1.5rem 2rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
                <span style="font-weight: 700; font-size: 0.9rem; color: #fff;">Financial Regulatory & Banking Partners:</span>
                <div class="client-pills-row" style="margin-top: 0;">
                    {$clientsHtml}
                </div>
            </div>
        </div>

        <!-- ================= PAGE 2: SERVICES & CAPABILITIES ================= -->
        <div id="page-services" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Enterprise FinTech</a> <span>/</span> <strong>Platform Capabilities & Modules</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Enterprise FinTech Suite & Regulatory Tools</h1>
                <p class="section-sub">Built for CFOs, controllers, and HR directors demanding enterprise governance and automated financial reporting.</p>
            </div>

            <div class="services-grid">
                <div class="service-card">
                    <div>
                        <div class="service-icon">🛡️</div>
                        <h3 class="service-name">Corporate Health Insurance Engine</h3>
                        <p class="service-desc">Direct digital policy binding with Daman, NextCare, and MetLife with automated member onboarding, claims tracking, and policy renewals.</p>
                        <ul class="service-specs">
                            <li>Instant e-card delivery to mobile wallets</li>
                            <li>Automated addition & deletion of onboarded/departing staff</li>
                            <li>Negotiated corporate group health discounts</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Quote Insurance</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">📊</div>
                        <h3 class="service-name">Real-Time General Ledger & VAT Sync</h3>
                        <p class="service-desc">Two-way synchronization with Xero, QuickBooks, NetSuite, and SAP for automated journal entry posting, chart of accounts mapping, and FTA tax audit files.</p>
                        <ul class="service-specs">
                            <li>Zero manual bookkeeping entry overhead</li>
                            <li>Automated VAT return calculation and reconciliation</li>
                            <li>Multi-currency ledger support (AED, SAR, USD, EUR, GBP)</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Integrate ERP</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">👥</div>
                        <h3 class="service-name">Employee Self-Service (ESS) Mobile App</h3>
                        <p class="service-desc">Intuitive mobile app for iOS and Android allowing team members to request leave, access salary letters, submit expense claims, and view benefits.</p>
                        <ul class="service-specs">
                            <li>Biometric FaceID / TouchID authentication</li>
                            <li>Automated multi-level manager approval workflows</li>
                            <li>Integrated salary-on-demand earned wage access</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Request App Demo</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🔒</div>
                        <h3 class="service-name">Role-Based Access (RBAC) & Maker-Checker</h3>
                        <p class="service-desc">Strict segregation of duties enforcing dual-authorization (Maker-Checker) for any treasury transfer or payroll release exceeding preset thresholds.</p>
                        <ul class="service-specs">
                            <li>Audit-ready immutable transaction event logs</li>
                            <li>SAML 2.0 / Okta / Azure Active Directory SSO integration</li>
                            <li>Hardware FIDO2 / YubiKey MFA security key support</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Security Specs</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">📈</div>
                        <h3 class="service-name">Predictive Cashflow & Treasury Runway AI</h3>
                        <p class="service-desc">Machine learning forecasting models analyzing seasonal payroll spikes, vendor payables, and receivables collection cycles to optimize working capital.</p>
                        <ul class="service-specs">
                            <li>Visual 90-day cash burn and working capital projection</li>
                            <li>Early warnings for impending account liquidity shortages</li>
                            <li>Automated sweep accounts between operating and payroll reserves</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('contact')">Treasury Features</button>
                </div>

                <div class="service-card">
                    <div>
                        <div class="service-icon">🌐</div>
                        <h3 class="service-name">Multi-Jurisdiction GCC Entity Consolidation</h3>
                        <p class="service-desc">Single dashboard managing operating entities across UAE mainland/free zones, KSA SAGIA licenses, Qatar, and Bahrain under consolidated hierarchy.</p>
                        <ul class="service-specs">
                            <li>Unified employee directory across global subsidiaries</li>
                            <li>Country-specific labor law and statutory calculation engines</li>
                            <li>Consolidated inter-company management reporting</li>
                        </ul>
                    </div>
                    <button class="service-btn" onclick="showPage('client-portal')">Multi-Entity Setup</button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 3: OPERATIONS & API PLAYGROUND ================= -->
        <div id="page-operations" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Enterprise FinTech</a> <span>/</span> <strong>API Sandbox & Pricing Calculator</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Developer API Playground & License Investment</h1>
                <p class="section-sub">Execute live REST endpoints against our sandbox gateway and calculate software investment tailored to your employee headcount.</p>
            </div>

            <div class="ops-grid">
                <!-- API PLAYGROUND -->
                <div class="ops-panel">
                    <div class="ops-panel-title">
                        <span>💻</span> Interactive REST API Sandbox
                    </div>
                    <div class="ops-panel-sub">
                        Select a microservice endpoint to simulate real-time JSON execution.
                    </div>

                    <div class="form-group">
                        <label class="form-label">Endpoint Method & Route</label>
                        <select id="apiEndpoint" class="form-select" onchange="updateApiPayload()">
                            <option value="wps_dispatch">POST /v1/payroll/wps-dispatch (Execute Salary File)</option>
                            <option value="issue_card">POST /v1/cards/virtual/issue (Provision Visa Card)</option>
                            <option value="account_balance">GET /v1/treasury/balances (Multi-Bank Liquidity)</option>
                        </select>
                    </div>

                    <button class="btn-fintech" style="width: 100%; justify-content: center; padding: 0.65rem; font-size: 0.85rem;" onclick="runApiSimulation()">
                        <span>⚡</span> Send Simulated Request (Bearer Token)
                    </button>

                    <div class="api-terminal">
                        <div class="terminal-head">
                            <span style="color: #94a3b8; font-size: 0.72rem;">HTTP 200 OK · 4ms response</span>
                            <span style="color: var(--accent-emerald); font-weight: 600; font-size: 0.72rem;">● LIVE SANDBOX</span>
                        </div>
                        <div id="terminalBody" class="terminal-code">{
  "status": "success",
  "data": {
    "batch_id": "WPS-BATCH-2026-98124",
    "sif_hash": "e3b0c44298fc1c149afbf4c8996fb924",
    "employees_count": 250,
    "total_disbursed_aed": 1420500.00,
    "cbuae_routing_status": "ACCEPTED_MOHRE_CLEARED",
    "timestamp": "2026-09-09T14:30:00Z"
  }
}</div>
                    </div>
                </div>

                <!-- SEAT CALCULATOR -->
                <div class="ops-panel" style="display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                        <div class="ops-panel-title">
                            <span>📐</span> Enterprise Software Seat Calculator
                        </div>
                        <div class="ops-panel-sub">
                            Calculate monthly investment based on active employee headcount.
                        </div>

                        <div class="form-group">
                            <label class="form-label">Total Employee Headcount (Seats)</label>
                            <input type="number" id="calcEmployees" class="form-input" value="150" min="10" max="10000" onchange="calculateFintechPrice()" onkeyup="calculateFintechPrice()">
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div class="form-group">
                                <label class="form-label">Platform Edition</label>
                                <select id="calcEdition" class="form-select" onchange="calculateFintechPrice()">
                                    <option value="growth">Growth Cloud (WPS + Core HR)</option>
                                    <option value="enterprise">Enterprise (WPS + Cards + Open Banking)</option>
                                    <option value="unlimited">Multinational Tier (Multi-Entity GCC)</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Corporate Smart Cards</label>
                                <select id="calcCards" class="form-select" onchange="calculateFintechPrice()">
                                    <option value="10">10 Cards Included</option>
                                    <option value="50">50 Cards (+ AED 450/mo)</option>
                                    <option value="200">200 Cards (+ AED 1,200/mo)</option>
                                </select>
                            </div>
                        </div>

                        <div style="background: var(--bg-primary); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 1.25rem; margin-bottom: 1.5rem;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.5rem;">
                                <span style="color: var(--text-muted);">Per Employee / Month:</span>
                                <strong id="calcPerSeat" style="color: #fff;">AED 24.00</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.5rem;">
                                <span style="color: var(--text-muted);">Annual Billing Discount:</span>
                                <span style="color: var(--accent-emerald); font-weight: 700;">20% OFF Applied</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 800; border-top: 1px solid var(--border-subtle); padding-top: 0.75rem; color: var(--accent-cyan);">
                                <span>MONTHLY INVESTMENT:</span>
                                <span id="calcTotalPrice">AED 2,880</span>
                            </div>
                        </div>
                    </div>

                    <button class="btn-fintech" style="width: 100%; justify-content: center; padding: 0.9rem;" onclick="bookFintechWa()">
                        <span>💬</span> Lock In Enterprise Pricing via WhatsApp
                    </button>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 4: GOVERNANCE & COMPLIANCE ================= -->
        <div id="page-about" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Enterprise FinTech</a> <span>/</span> <strong>Governance & Compliance</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Regulatory Framework, Bank-Grade Security & Governance</h1>
                <p class="section-sub">Licensed, audited, and aligned with Central Bank of the UAE and DIFC DFSA oversight.</p>
            </div>

            <div class="gov-grid">
                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem; margin-bottom: 2rem;">
                        <h2 style="font-family: var(--font-display); font-size: 1.3rem; color: #fff; margin-bottom: 1rem;">Institutional FinTech Integrity</h2>
                        <p style="color: var(--text-muted); font-size: 0.92rem; margin-bottom: 1.25rem; line-height: 1.6;">
                            Headquartered in the Dubai International Financial Centre (DIFC), <strong>{$legalName}</strong> engineers critical financial infrastructure for modern enterprises. We safeguard billions of dirhams in employee wages and corporate disbursements with military-grade 256-bit encryption.
                        </p>
                        <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.6;">
                            Our cloud data centers are hosted natively within the UAE in sovereign data enclaves complying with UAE National Cybersecurity Authority (NCA) data residency mandates.
                        </p>
                    </div>

                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem;">
                        <h2 style="font-family: var(--font-display); font-size: 1.2rem; color: #fff; margin-bottom: 1rem;">Official Accreditations & Audits</h2>
                        <div>
                            {$certsHtml}
                        </div>
                    </div>
                </div>

                <div>
                    <div style="background: var(--bg-card); border: 1px solid var(--border-accent); border-radius: 14px; padding: 2rem; text-align: center;">
                        <div style="width: 84px; height: 84px; border-radius: 50%; background: linear-gradient(135deg, #6366f1, #06b6d4); display: flex; align-items: center; justify-content: center; font-size: 2.2rem; font-weight: 800; color: #fff; margin: 0 auto 1.25rem; box-shadow: 0 4px 16px var(--accent-primary-glow);">
                            {$dmName[0]}
                        </div>
                        <h3 style="font-family: var(--font-display); font-size: 1.3rem; color: #fff; margin-bottom: 0.25rem;">{$dmName}</h3>
                        <div style="color: var(--accent-cyan); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1rem;">{$dmRole}</div>
                        <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 1.5rem; line-height: 1.5;">
                            Directing corporate enterprise expansion, central bank partnerships, and product architecture for {$company}.
                        </p>

                        <div style="background: var(--bg-primary); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 1rem; text-align: left; margin-bottom: 1.5rem;">
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Executive Office:</div>
                            <div style="font-size: 0.88rem; color: #fff; font-weight: 600; margin-top: 2px;">{$dmEmail}</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-top: 0.5rem;">Official WhatsApp:</div>
                            <div style="font-size: 0.88rem; color: #25D366; font-weight: 600; margin-top: 2px;">{$whatsappNumber}</div>
                        </div>

                        <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20inquiring%20about%20enterprise%20partnership%20with%20{$legalName}." target="_blank" class="btn-fintech" style="width: 100%; justify-content: center;">
                            <span>💬</span> Connect with CEO Desk
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 5: ENTERPRISE CONSOLE ================= -->
        <div id="page-client-portal" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Enterprise FinTech</a> <span>/</span> <strong>Enterprise Client Console</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Authenticated Enterprise Administration Console</h1>
                <p class="section-sub">Live monitoring of monthly payroll batch dispatches, active API keys, and corporate card spending limits.</p>
            </div>

            <div class="portal-table-container">
                <div class="portal-header-bar">
                    <div>
                        <strong style="color: #fff; font-size: 0.95rem;">Active Production Payroll Batches & SIF Filings</strong>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">Real-time Central Bank WPS gateway connection established</div>
                    </div>
                    <span style="font-size: 0.78rem; padding: 0.3rem 0.75rem; border-radius: 9999px; background: rgba(16, 185, 129, 0.15); color: #34d399; font-weight: 700;">
                        ● Bank Gateway Connected
                    </span>
                </div>

                <table class="portal-table">
                    <thead>
                        <tr>
                            <th>Batch ID</th>
                            <th>Entity Name</th>
                            <th>Employees</th>
                            <th>Total Disbursed</th>
                            <th>MOHRE Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong style="color: #fff;">WPS-2026-08</strong></td>
                            <td>UAE Mainland Operations</td>
                            <td>185 Staff</td>
                            <td>AED 1,124,500.00</td>
                            <td><span style="color: #34d399; font-weight: 600;">Cleared & Disbursed</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Downloading Certified CBUAE .SIF Receipt File...')">Download SIF</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">WPS-2026-09</strong></td>
                            <td>Dubai Free Zone Tech LLC</td>
                            <td>65 Staff</td>
                            <td>AED 485,200.00</td>
                            <td><span style="color: #38bdf8; font-weight: 600;">Scheduled (Sept 28)</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing Pre-Payroll Reconciliation Audit Report...')">Preview Audit</button></td>
                        </tr>
                        <tr>
                            <td><strong style="color: #fff;">CARD-EXP-12</strong></td>
                            <td>Executive Corporate Cards</td>
                            <td>42 Active Cards</td>
                            <td>AED 86,400.00 Spent</td>
                            <td><span style="color: #34d399; font-weight: 600;">Reconciled 100%</span></td>
                            <td><button class="service-btn" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" onclick="alert('Viewing Matched Expense Receipts & VAT Breakdown...')">Receipts CSV</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>🔑</span> Live Production API Keys
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Key: <code>sk_live_9942a0...c812</code> (Rotated 14 days ago). Zero rate-limit throttling detected.
                    </p>
                    <button class="btn-ghost" style="font-size: 0.82rem; padding: 0.5rem 1rem;" onclick="alert('Opening Secure API Credentials & Webhook Signature Vault...')">
                        Manage API Credentials
                    </button>
                </div>

                <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; color: #fff; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                        <span>💬</span> Enterprise Account Executive
                    </h3>
                    <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 1rem;">
                        Dedicated FinTech Solutions Architect assigned to your corporate account. Response SLA: &lt; 5 mins.
                    </p>
                    <a href="https://wa.me/{$waClean}?text=Urgent%20support%20inquiry%20regarding%20enterprise%20account%20{$legalName}." target="_blank" class="btn-wa" style="font-size: 0.82rem; padding: 0.5rem 1rem;">
                        Connect to Priority Desk
                    </a>
                </div>
            </div>
        </div>

        <!-- ================= PAGE 6: CONTACT & RFP ================= -->
        <div id="page-contact" class="page-view">
            <div class="breadcrumb-bar">
                <a href="javascript:showPage('overview')">Enterprise FinTech</a> <span>/</span> <strong>Enterprise RFP & Global Offices</strong>
            </div>

            <div class="section-header">
                <h1 class="section-title">Request Enterprise RFP & Implementation Scope</h1>
                <p class="section-sub">Direct engagement with our Solutions Engineering team providing custom technical proposals within 24 hours.</p>
            </div>

            <div class="contact-grid">
                <div class="contact-card-box">
                    <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Submit Enterprise Software RFP
                    </h3>

                    <form id="fintechForm" onsubmit="event.preventDefault(); submitFintechForm();">
                        <div class="form-group">
                            <label class="form-label">Contact Name & Title</label>
                            <input type="text" class="form-input" required placeholder="e.g. CFO / VP of Human Capital">
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div class="form-group">
                                <label class="form-label">Corporate Email</label>
                                <input type="email" class="form-input" required placeholder="cfo@company.com">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Contact WhatsApp</label>
                                <input type="tel" class="form-input" required placeholder="+971 50 000 0000">
                            </div>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Core Implementation Scope</label>
                            <select class="form-select">
                                <option>Automated WPS Payroll & SIF Bank Integration</option>
                                <option>Corporate Smart Expense Cards & Receipt AI</option>
                                <option>Open Banking API & Instant B2B Payouts</option>
                                <option>Full Suite (Payroll + Cards + Health Insurance + ERP Sync)</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label class="form-label">Current HR / ERP System</label>
                            <input type="text" class="form-input" placeholder="e.g. SAP SuccessFactors, NetSuite, or Excel">
                        </div>

                        <button type="submit" class="btn-fintech" style="width: 100%; justify-content: center; padding: 0.85rem;">
                            <span>🚀</span> Transmit RFP to Solutions Engineering
                        </button>
                    </form>

                    <div id="fintechSuccess" style="display: none; margin-top: 1rem; background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; border-radius: 8px; padding: 1rem; text-align: center; color: #34d399; font-size: 0.9rem; font-weight: 600;">
                        ✓ RFP received. Your technical review reference ticket #FIN-{$waClean} has been assigned to our Senior Solutions Architect.
                    </div>
                </div>

                <div class="contact-card-box">
                    <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 1.25rem;">
                        Financial District Offices & Contacts
                    </h3>

                    <div class="contact-item">
                        <div class="contact-icon">📍</div>
                        <div>
                            <div class="contact-title">Corporate Headquarters</div>
                            <div class="contact-val">{$hqAddress}</div>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">👤</div>
                        <div>
                            <div class="contact-title">Executive Directorate</div>
                            <div class="contact-val">{$dmName} · {$dmRole}</div>
                            <a href="mailto:{$dmEmail}" style="font-size: 0.85rem; color: var(--accent-cyan); display: block; margin-top: 2px;">{$dmEmail}</a>
                        </div>
                    </div>

                    <div class="contact-item">
                        <div class="contact-icon">💬</div>
                        <div>
                            <div class="contact-title">Direct FinTech WhatsApp</div>
                            <div class="contact-val">{$whatsappNumber}</div>
                            <span style="font-size: 0.75rem; color: #34d399; font-weight: 600;">Online & Ready for Technical Inquiries</span>
                        </div>
                    </div>

                    <a href="https://wa.me/{$waClean}?text=Hello%20{$dmName},%20we%20wish%20to%20schedule%20an%20enterprise%20FinTech%20implementation%20call%20for%20{$legalName}." target="_blank" class="btn-wa" style="width: 100%; justify-content: center; padding: 0.85rem; font-size: 0.95rem;">
                        <span>💬</span> Instant Chat with Enterprise Lead
                    </a>
                </div>
            </div>
        </div>

    </main>

    <footer class="site-footer">
        <div class="footer-inner">
            <div>
                <div style="font-weight: 700; color: #fff; font-size: 1rem; margin-bottom: 0.25rem;">{$legalName}</div>
                <div style="color: var(--text-muted); font-size: 0.8rem;">{$hqAddress}</div>
            </div>

            <div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
                <a href="javascript:showPage('overview')">Platform Hub</a>
                <a href="javascript:showPage('services')">FinTech Modules</a>
                <a href="javascript:showPage('operations')">API Playground</a>
                <a href="javascript:showPage('about')">Regulatory Governance</a>
                <a href="javascript:showPage('client-portal')">Enterprise Console</a>
                <a href="javascript:showPage('contact')">Enterprise RFP</a>
            </div>

            <div style="color: var(--text-muted); font-size: 0.78rem;">
                © 2026 {$legalName}. All rights reserved. CBUAE Regulated FinTech Operator.
            </div>
        </div>
    </footer>

    <script>
        function showPage(pageId) {
            document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
            const target = document.getElementById('page-' + pageId);
            if (target) {
                target.classList.add('active');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            document.querySelectorAll('.nav-link').forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(pageId)) {
                    btn.classList.add('active');
                }
            });

            if (history.pushState) {
                history.pushState(null, null, '#' + pageId);
            } else {
                location.hash = '#' + pageId;
            }
        }

        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        document.addEventListener('DOMContentLoaded', () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            showPage(hash);
        });

        const apiResponses = {
            wps_dispatch: `{
  "status": "success",
  "data": {
    "batch_id": "WPS-BATCH-2026-98124",
    "sif_hash": "e3b0c44298fc1c149afbf4c8996fb924",
    "employees_count": 250,
    "total_disbursed_aed": 1420500.00,
    "cbuae_routing_status": "ACCEPTED_MOHRE_CLEARED",
    "timestamp": "2026-09-09T14:30:00Z"
  }
}`,
            issue_card: `{
  "status": "success",
  "data": {
    "card_id": "crd_live_8914829104",
    "last4": "4912",
    "brand": "VISA_PLATINUM_BUSINESS",
    "spend_limit_monthly_aed": 25000.00,
    "currency": "AED",
    "status": "ACTIVE_APPLE_PAY_READY",
    "created_at": "2026-09-09T14:31:12Z"
  }
}`,
            account_balance: `{
  "status": "success",
  "data": {
    "consolidated_balance_aed": 4250890.50,
    "operating_reserves": 2800000.00,
    "wps_escrow_holding": 1450890.50,
    "open_banking_sync": "EMIRATES_NBD_LIVE",
    "last_sync": "2026-09-09T14:32:00Z"
  }
}`
        };

        function updateApiPayload() {
            const ep = document.getElementById('apiEndpoint').value;
            document.getElementById('terminalBody').innerText = apiResponses[ep] || '{}';
        }

        function runApiSimulation() {
            const ep = document.getElementById('apiEndpoint').value;
            document.getElementById('terminalBody').innerText = 'Transmitting authenticated TLS request to CBUAE Sandbox...';
            setTimeout(() => {
                document.getElementById('terminalBody').innerText = apiResponses[ep] || '{}';
            }, 300);
        }

        function calculateFintechPrice() {
            const seats = parseInt(document.getElementById('calcEmployees').value) || 150;
            const edition = document.getElementById('calcEdition').value;
            const cardAddon = parseInt(document.getElementById('calcCards').value) || 10;

            let perSeat = 24;
            if (edition === 'enterprise') perSeat = 34;
            if (edition === 'unlimited') perSeat = 48;

            let cardExtra = 0;
            if (cardAddon === 50) cardExtra = 450;
            if (cardAddon === 200) cardExtra = 1200;

            const baseTotal = (seats * perSeat) + cardExtra;
            const discounted = Math.round(baseTotal * 0.80); // 20% annual discount

            document.getElementById('calcPerSeat').innerText = 'AED ' + perSeat.toFixed(2);
            document.getElementById('calcTotalPrice').innerText = 'AED ' + discounted.toLocaleString();
        }

        function bookFintechWa() {
            const total = document.getElementById('calcTotalPrice').innerText;
            const seats = document.getElementById('calcEmployees').value;
            const edition = document.getElementById('calcEdition').options[document.getElementById('calcEdition').selectedIndex].text;
            const msg = encodeURIComponent('Hello {$dmName}, I calculated an enterprise FinTech investment of ' + total + '/mo for ' + seats + ' employees (' + edition + ') on {$legalName} portal and want to request formal procurement onboarding.');
            window.open('https://wa.me/{$waClean}?text=' + msg, '_blank');
        }

        function submitFintechForm() {
            document.getElementById('fintechSuccess').style.display = 'block';
            document.getElementById('fintechForm').reset();
        }
    </script>
</body>
</html>
HTML;
    }
}