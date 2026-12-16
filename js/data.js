/**
 * Deltek Ajera Browser Timesheet — Realistic A&E + Land Surveying Dataset
 * Firm: Summit Design & Survey Group
 */

window.AJERA_DATA = {
  company: {
    name: "Summit Design & Survey Group",
    requireCertification: true,
    certificationText:
      "I certify that the hours reported on this timesheet accurately reflect all direct and overhead time worked during the pay period, and that all required client billing notes are complete and accurate.",
    weeklyTargetHours: 40.0,
    allowEmployeeTypeOverride: true,
    shadeWeekends: true,
  },

  employees: [
    {
      id: "emp-jordan",
      name: "Jordan Ellis",
      credentials: "PE",
      title: "Senior Project Engineer",
      department: "Civil / Multi-Discipline",
      defaultEmployeeType: "Senior Project Engineer",
      supervisor: "Scott Henderson, PE",
      initials: "JE",
    },
    {
      id: "emp-maya",
      name: "Maya Chen",
      credentials: "AIA",
      title: "Project Architect",
      department: "Architecture",
      defaultEmployeeType: "Project Architect",
      supervisor: "Elena Vance, AIA",
      initials: "MC",
    },
    {
      id: "emp-travis",
      name: "Travis Kowalski",
      credentials: "PLS",
      title: "Survey Manager",
      department: "Geomatics & Land Surveying",
      defaultEmployeeType: "PLS / Survey Manager",
      supervisor: "Scott Henderson, PE",
      initials: "TK",
    },
  ],

  employeeTypes: [
    "Principal-in-Charge",
    "Senior Project Engineer",
    "Project Engineer",
    "Project Architect",
    "Architectural Designer",
    "Structural Engineer",
    "PLS / Survey Manager",
    "Survey Crew Chief",
    "CAD / BIM Technician",
  ],

  activities: [
    { id: "act-arch-des", code: "ARCH", name: "Architectural Design" },
    { id: "act-struc", code: "STRC", name: "Structural Engineering" },
    { id: "act-civil", code: "CIVL", name: "Civil Site Design" },
    { id: "act-cad", code: "BIM", name: "CAD / BIM Production" },
    { id: "act-surv-bnd", code: "SBND", name: "Field Survey - Boundary" },
    { id: "act-surv-topo", code: "STOP", name: "Field Survey - Topographic" },
    { id: "act-surv-stk", code: "SSTK", name: "Construction Staking" },
    { id: "act-surv-off", code: "SOFF", name: "Survey Calc & Platting" },
    { id: "act-pm", code: "PM", name: "Project Management" },
    { id: "act-site", code: "SITE", name: "Site Visit / Field Observation" },
    { id: "act-qaqc", code: "QAQC", name: "QA/QC & Peer Review" },
    { id: "act-coord", code: "CORD", name: "Client / Agency Coordination" },
    { id: "act-prop", code: "PROP", name: "Proposal & Scope Prep" },
  ],

  projects: [
    {
      id: "25-104",
      code: "25-104",
      name: "Oakridge Regional Medical Clinic",
      client: "Oakridge Health Partners",
      pm: "Elena Vance, AIA",
      discipline: "Architecture / Structural",
      phases: [
        {
          id: "25-104-02",
          code: "02",
          name: "02 - Design Development (DD)",
          status: "Closed",
          requireNotes: true,
        },
        {
          id: "25-104-03",
          code: "03",
          name: "03 - Construction Documents (CD)",
          status: "Active",
          requireNotes: true,
        },
        {
          id: "25-104-04",
          code: "04",
          name: "04 - Permitting & Bid Assistance",
          status: "Active",
          requireNotes: true,
        },
      ],
    },
    {
      id: "25-118",
      code: "25-118",
      name: "Riverfront Mixed-Use Development",
      client: "Cascadia Urban Properties",
      pm: "Travis Kowalski, PLS",
      discipline: "Surveying / Civil",
      phases: [
        {
          id: "25-118-01",
          code: "01",
          name: "01 - Boundary & Control Survey",
          status: "Active",
          requireNotes: true,
        },
        {
          id: "25-118-02",
          code: "02",
          name: "02 - Topographic & Utility Survey",
          status: "Active",
          requireNotes: true,
        },
        {
          id: "25-118-03",
          code: "03",
          name: "03 - ALTA/NSPS Land Title Survey",
          status: "Active",
          requireNotes: true,
        },
        {
          id: "25-118-04",
          code: "04",
          name: "04 - Construction Staking",
          status: "Work Hold",
          requireNotes: true,
        },
      ],
    },
    {
      id: "26-012",
      code: "26-012",
      name: "City of Crestview - Public Works Yard",
      client: "City of Crestview",
      pm: "Jordan Ellis, PE",
      discipline: "Civil / Structural / Survey",
      phases: [
        {
          id: "26-012-01",
          code: "01",
          name: "01 - Civil Site & Grading",
          status: "Active",
          requireNotes: true,
        },
        {
          id: "26-012-02",
          code: "02",
          name: "02 - Structural Foundation Design",
          status: "Active",
          requireNotes: true,
        },
        {
          id: "26-012-03",
          code: "03",
          name: "03 - Stormwater & Permitting",
          status: "Active",
          requireNotes: false,
        },
      ],
    },
    {
      id: "26-019",
      code: "26-019",
      name: "Cascade Elementary Modernization",
      client: "North Valley School District",
      pm: "Maya Chen, AIA",
      discipline: "Architecture",
      phases: [
        {
          id: "26-019-01",
          code: "01",
          name: "01 - Schematic Design (SD)",
          status: "Active",
          requireNotes: false,
        },
        {
          id: "26-019-02",
          code: "02",
          name: "02 - Architectural BIM & Code Review",
          status: "Active",
          requireNotes: true,
        },
        {
          id: "26-019-03",
          code: "03",
          name: "03 - ADA Site Accessibility Upgrades",
          status: "Active",
          requireNotes: false,
        },
      ],
    },
    {
      id: "26-027",
      code: "26-027",
      name: "Highway 99 Corridor Widening",
      client: "State Dept. of Transportation",
      pm: "Scott Henderson, PE",
      discipline: "Civil / Surveying",
      phases: [
        {
          id: "26-027-01",
          code: "01",
          name: "01 - Right-of-Way & Boundary Survey",
          status: "Active",
          requireNotes: true,
        },
        {
          id: "26-027-02",
          code: "02",
          name: "02 - Roadway & Drainage Engineering",
          status: "Active",
          requireNotes: true,
        },
        {
          id: "26-027-03",
          code: "03",
          name: "03 - Legal Descriptions & Exhibits",
          status: "Active",
          requireNotes: true,
        },
      ],
    },
    {
      id: "26-031",
      code: "26-031",
      name: "Harborview Pedestrian Bridge",
      client: "Port of Bayside",
      pm: "Jordan Ellis, PE",
      discipline: "Structural",
      phases: [
        {
          id: "26-031-03",
          code: "03",
          name: "03 - Final Design & PS&E",
          status: "Closed",
          requireNotes: true,
        },
        {
          id: "26-031-04",
          code: "04",
          name: "04 - Construction Administration (CA)",
          status: "Active",
          requireNotes: true,
        },
      ],
    },
    {
      id: "26-044",
      code: "26-044",
      name: "Cedar Ridge Subdivision Phase II",
      client: "Alder Creek Homes LLC",
      pm: "Travis Kowalski, PLS",
      discipline: "Surveying / Civil",
      phases: [
        {
          id: "26-044-01",
          code: "01",
          name: "01 - Preliminary Plat & Lot Layout",
          status: "Active",
          requireNotes: false,
        },
        {
          id: "26-044-02",
          code: "02",
          name: "02 - Construction Staking & As-Builts",
          status: "Active",
          requireNotes: true,
        },
      ],
    },
    {
      id: "26-901",
      code: "26-901",
      name: "RFP - Westside Fire Station #4",
      client: "Metro Fire District",
      pm: "Elena Vance, AIA",
      discipline: "Business Development",
      phases: [
        {
          id: "26-901-01",
          code: "01",
          name: "01 - Marketing / Proposal Prep",
          status: "Marketing",
          requireNotes: false,
        },
      ],
    },
  ],

  overheadTypes: [
    { id: "oh-admin", name: "General & Administrative", requireNotes: false },
    { id: "oh-bd", name: "Marketing / Business Development", requireNotes: false },
    { id: "oh-pto", name: "PTO / Vacation", requireNotes: false },
    { id: "oh-hol", name: "Holiday", requireNotes: false },
    { id: "oh-train", name: "Training & Licensure (PE/AIA/PLS)", requireNotes: false },
    { id: "oh-equip", name: "Survey Fleet & Equipment Maintenance", requireNotes: false },
  ],

  /**
   * Build independent timesheets per persona (Week ending Sunday 12/20/2026 is current week)
   * Days array indices: 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun
   */
  buildInitialTimesheetsForEmployee: function (employeeId) {
    const emptyCells = () =>
      Array.from({ length: 7 }, () => ({ reg: 0, ot: 0, note: "", employeeType: "" }));

    const makeOverheadRows = (prefix) =>
      this.overheadTypes.map((oh) => ({
        id: `${prefix}-${oh.id}`,
        overheadId: oh.id,
        cells: emptyCells(),
      }));

    const currentWeek = {
      id: `${employeeId}-ts-2026-12-20`,
      employeeId,
      startDate: "2026-12-14",
      endDate: "2026-12-20",
      status: "In Progress",
      isCertified: false,
      certifiedAt: null,
      submittedAt: null,
      approvedBy: null,
      projectRows: [
        {
          id: `${employeeId}-cur-p1`,
          projectId: "",
          phaseId: "",
          activityId: "",
          cells: emptyCells(),
        },
      ],
      overheadRows: makeOverheadRows(`${employeeId}-cur`),
    };

    if (employeeId === "emp-maya") {
      // Maya Chen, AIA — Architecture historical week
      const mayaHist1Oh = makeOverheadRows("maya-h1");
      mayaHist1Oh[0].cells[0] = { reg: 1.0, ot: 0, note: "Weekly Architecture studio standup & staffing.", employeeType: "Project Architect" };
      mayaHist1Oh[4].cells[4] = { reg: 1.0, ot: 0, note: "AIA continuing education lunch session on mass timber codes.", employeeType: "Project Architect" };

      return [
        currentWeek,
        {
          id: "emp-maya-ts-2026-12-13",
          employeeId: "emp-maya",
          startDate: "2026-12-07",
          endDate: "2026-12-13",
          status: "Approved",
          isCertified: true,
          certifiedAt: "2026-12-11 16:18",
          submittedAt: "2026-12-11 16:18",
          approvedBy: "Elena Vance, AIA",
          projectRows: [
            {
              id: "maya-h1-p1",
              projectId: "26-019",
              phaseId: "26-019-01",
              activityId: "act-arch-des",
              cells: [
                { reg: 4.5, ot: 0, note: "Developed schematic classroom wing test fits for North Valley School District.", employeeType: "Project Architect" },
                { reg: 5.0, ot: 0, note: "Refined cafeteria daylighting study and exterior massing options.", employeeType: "Project Architect" },
                { reg: 4.0, ot: 0, note: "Client schematic design workshop with district facilities committee.", employeeType: "Project Architect" },
                { reg: 3.5, ot: 0, note: "Updated floor plan adjacency diagrams from committee feedback.", employeeType: "Project Architect" },
                { reg: 3.0, ot: 0, note: "Prepared SD presentation boards and cost-estimator area takeoff.", employeeType: "Project Architect" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
              ],
            },
            {
              id: "maya-h1-p2",
              projectId: "25-104",
              phaseId: "25-104-03",
              activityId: "act-cad",
              cells: [
                { reg: 2.5, ot: 0, note: "Coordinated imaging wing partition types and acoustic ratings in Revit.", employeeType: "Project Architect" },
                { reg: 3.0, ot: 0, note: "Detailed curtain wall head/sill sections on sheets A5.1–A5.3.", employeeType: "Project Architect" },
                { reg: 4.0, ot: 0, note: "Resolved structural steel clash checks with Jordan Ellis.", employeeType: "Project Architect" },
                { reg: 4.5, ot: 0, note: "Updated door hardware schedules and life-safety egress plans.", employeeType: "Project Architect" },
                { reg: 4.0, ot: 0, note: "Issued 75% architectural CD check set for internal QA/QC.", employeeType: "Project Architect" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
              ],
            },
          ],
          overheadRows: mayaHist1Oh,
        },
      ];
    }

    if (employeeId === "emp-travis") {
      // Travis Kowalski, PLS — Land Surveying historical week
      const travisHist1Oh = makeOverheadRows("travis-h1");
      travisHist1Oh[5].cells[0] = { reg: 1.5, ot: 0, note: "Trimble S7 robotic total station collimation check and truck #2 inventory.", employeeType: "PLS / Survey Manager" };
      travisHist1Oh[0].cells[4] = { reg: 1.0, ot: 0, note: "Weekly survey crew dispatch scheduling and safety tailgate review.", employeeType: "PLS / Survey Manager" };

      return [
        currentWeek,
        {
          id: "emp-travis-ts-2026-12-13",
          employeeId: "emp-travis",
          startDate: "2026-12-07",
          endDate: "2026-12-13",
          status: "Approved",
          isCertified: true,
          certifiedAt: "2026-12-11 17:10",
          submittedAt: "2026-12-11 17:10",
          approvedBy: "Scott Henderson, PE",
          projectRows: [
            {
              id: "travis-h1-p1",
              projectId: "25-118",
              phaseId: "25-118-02",
              activityId: "act-surv-topo",
              cells: [
                { reg: 5.5, ot: 0, note: "Field topographic survey along Riverfront Parcel B and storm/sanitary rim-to-invert dips.", employeeType: "PLS / Survey Manager" },
                { reg: 4.5, ot: 0, note: "Completed utility locate tie-ins and overhead wire elevation shots.", employeeType: "PLS / Survey Manager" },
                { reg: 3.0, ot: 0, note: "Processed RTK GNSS control network adjustment and Civil 3D surface QC.", employeeType: "PLS / Survey Manager" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
                { reg: 2.0, ot: 0, note: "Issued topo CAD base map to civil engineering team.", employeeType: "PLS / Survey Manager" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
              ],
            },
            {
              id: "travis-h1-p2",
              projectId: "26-027",
              phaseId: "26-027-01",
              activityId: "act-surv-bnd",
              cells: [
                { reg: 1.0, ot: 0, note: "Researched county assessor plats and historical DOT right-of-way maps.", employeeType: "PLS / Survey Manager" },
                { reg: 3.5, ot: 0, note: "Field boundary reconnaissance and monument search along Hwy 99 corridor.", employeeType: "PLS / Survey Manager" },
                { reg: 5.0, ot: 0, note: "Boundary resolution calculations and record-vs-measured traverse check.", employeeType: "PLS / Survey Manager" },
                { reg: 5.0, ot: 0, note: "Drafted right-of-way control exhibit and monumentation table.", employeeType: "PLS / Survey Manager" },
                { reg: 2.0, ot: 0, note: "PLS peer review of preliminary Hwy 99 ROW acquisition exhibits.", employeeType: "PLS / Survey Manager" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
              ],
            },
            {
              id: "travis-h1-p3",
              projectId: "26-044",
              phaseId: "26-044-02",
              activityId: "act-surv-stk",
              cells: [
                { reg: 0, ot: 0, note: "", employeeType: "" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
                { reg: 3.0, ot: 0, note: "Prepared construction staking point file for Cedar Ridge Phase II sanitary sewer offsets.", employeeType: "PLS / Survey Manager" },
                { reg: 3.0, ot: 0, note: "Field staking of Lots 12–18 building corners and grade hubs.", employeeType: "PLS / Survey Manager" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
                { reg: 0, ot: 0, note: "", employeeType: "" },
              ],
            },
          ],
          overheadRows: travisHist1Oh,
        },
      ];
    }

    // Default: Jordan Ellis, PE — Civil / Structural / Multi-Discipline historical weeks
    const histWeek1ProjectRows = [
      {
        id: "h1-p1",
        projectId: "26-012",
        phaseId: "26-012-01",
        activityId: "act-civil",
        cells: [
          { reg: 4.5, ot: 0, note: "Refined rough grading plan and detention pond outlet elevations for Crestview yard.", employeeType: "Senior Project Engineer" },
          { reg: 6.0, ot: 0, note: "Updated Civil 3D surface model and cut/fill earthwork calculations.", employeeType: "Senior Project Engineer" },
          { reg: 3.5, ot: 0, note: "Coordinated utility trench clearances with City Public Works reviewer.", employeeType: "Senior Project Engineer" },
          { reg: 4.0, ot: 0, note: "Prepared 60% civil site submittal sheets C2.1 through C2.5.", employeeType: "Senior Project Engineer" },
          { reg: 2.0, ot: 0, note: "Internal QA/QC check on grading callouts prior to client transmittal.", employeeType: "Senior Project Engineer" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
        ],
      },
      {
        id: "h1-p2",
        projectId: "25-104",
        phaseId: "25-104-03",
        activityId: "act-struc",
        cells: [
          { reg: 3.0, ot: 0, note: "Reviewed structural steel beam deflections over imaging wing.", employeeType: "Senior Project Engineer" },
          { reg: 2.0, ot: 0, note: "Coordinated roof mechanical curb framing with MEP consultant.", employeeType: "Senior Project Engineer" },
          { reg: 4.0, ot: 0, note: "Updated lateral shear wall schedules in Revit structural model.", employeeType: "Senior Project Engineer" },
          { reg: 3.5, ot: 0, note: "Resolved RFI redlines on footing depth at north ambulance canopy.", employeeType: "Senior Project Engineer" },
          { reg: 3.0, ot: 0, note: "Issued structural CD progress set to Oakridge Health PM.", employeeType: "Senior Project Engineer" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
        ],
      },
      {
        id: "h1-p3",
        projectId: "26-031",
        phaseId: "26-031-04",
        activityId: "act-site",
        cells: [
          { reg: 0, ot: 0, note: "", employeeType: "" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
          { reg: 2.5, ot: 0, note: "Site visit at Harborview abutment pour; verified rebar clearances and anchor bolt layout.", employeeType: "Senior Project Engineer" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
        ],
      },
    ];
    const histWeek1Overhead = makeOverheadRows("jordan-h1");
    histWeek1Overhead[0].cells[0] = { reg: 0.5, ot: 0, note: "Weekly Monday staff resource meeting.", employeeType: "Senior Project Engineer" };
    histWeek1Overhead[0].cells[2] = { reg: 0.5, ot: 0, note: "Internal project kickoff coordination.", employeeType: "Senior Project Engineer" };
    histWeek1Overhead[0].cells[3] = { reg: 0.5, ot: 0, note: "Expense report and project filing.", employeeType: "Senior Project Engineer" };
    histWeek1Overhead[0].cells[4] = { reg: 0.5, ot: 0, note: "Weekly timesheet & billing review.", employeeType: "Senior Project Engineer" };

    const histWeek2ProjectRows = [
      {
        id: "h2-p1",
        projectId: "26-012",
        phaseId: "26-012-01",
        activityId: "act-civil",
        cells: [
          { reg: 6.0, ot: 0, note: "Preliminary site grading and access drive geometry.", employeeType: "Senior Project Engineer" },
          { reg: 6.5, ot: 0, note: "Stormwater runoff modeling and bioretention sizing.", employeeType: "Senior Project Engineer" },
          { reg: 5.5, ot: 0, note: "Utility coordination and fire hydrant flow analysis.", employeeType: "Senior Project Engineer" },
          { reg: 6.0, ot: 0, note: "Prepared draft civil site exhibits for City staff review.", employeeType: "Senior Project Engineer" },
          { reg: 4.0, ot: 0, note: "Client review meeting and action item log.", employeeType: "Senior Project Engineer" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
        ],
      },
      {
        id: "h2-p2",
        projectId: "25-118",
        phaseId: "25-118-02",
        activityId: "act-coord",
        cells: [
          { reg: 2.0, ot: 0, note: "Reviewed survey topo deliverables against civil base map.", employeeType: "Senior Project Engineer" },
          { reg: 1.5, ot: 0, note: "Resolved datum tie-in discrepancy with survey crew chief.", employeeType: "Senior Project Engineer" },
          { reg: 2.5, ot: 0, note: "Checked invert elevations on sanitary manholes along Parcel B.", employeeType: "Senior Project Engineer" },
          { reg: 2.0, ot: 0, note: "QA review of final topo contours prior to delivery.", employeeType: "Senior Project Engineer" },
          { reg: 2.0, ot: 0, note: "Transmitted coordinated survey/civil CAD package to client.", employeeType: "Senior Project Engineer" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
          { reg: 0, ot: 0, note: "", employeeType: "" },
        ],
      },
    ];
    const histWeek2Overhead = makeOverheadRows("jordan-h2");
    histWeek2Overhead[4].cells[4] = { reg: 2.0, ot: 0, note: "PE Continuing Education webinar on stormwater BMPs.", employeeType: "Senior Project Engineer" };

    return [
      currentWeek,
      {
        id: "emp-jordan-ts-2026-12-13",
        employeeId: "emp-jordan",
        startDate: "2026-12-07",
        endDate: "2026-12-13",
        status: "Approved",
        isCertified: true,
        certifiedAt: "2026-12-11 16:42",
        submittedAt: "2026-12-11 16:42",
        approvedBy: "Scott Henderson, PE",
        projectRows: histWeek1ProjectRows,
        overheadRows: histWeek1Overhead,
      },
      {
        id: "emp-jordan-ts-2026-12-06",
        employeeId: "emp-jordan",
        startDate: "2026-11-30",
        endDate: "2026-12-06",
        status: "Approved",
        isCertified: true,
        certifiedAt: "2026-12-04 17:05",
        submittedAt: "2026-12-04 17:05",
        approvedBy: "Scott Henderson, PE",
        projectRows: histWeek2ProjectRows,
        overheadRows: histWeek2Overhead,
      },
    ];
  },

  buildInitialTimesheetsByEmployee: function () {
    const map = {};
    this.employees.forEach((emp) => {
      map[emp.id] = this.buildInitialTimesheetsForEmployee(emp.id);
    });
    return map;
  },

  /**
   * Firm-wide timesheet compliance snapshot for the optional "Manage > Timesheet Status" inquiry
   */
  firmCompliance: [
    { name: "Jordan Ellis, PE", dept: "Civil / Structural", supervisor: "Scott Henderson", status: "In Progress", hours: 0.0, lastSaved: "Today" },
    { name: "Maya Chen, AIA", dept: "Architecture", supervisor: "Elena Vance", status: "In Progress", hours: 18.5, lastSaved: "Yesterday 5:12 PM" },
    { name: "Travis Kowalski, PLS", dept: "Land Surveying", supervisor: "Scott Henderson", status: "Not Started", hours: 0.0, lastSaved: "—" },
    { name: "Marcus Bell, EIT", dept: "Civil Engineering", supervisor: "Jordan Ellis", status: "In Progress", hours: 24.0, lastSaved: "Yesterday 4:40 PM" },
    { name: "Hannah Brooks", dept: "Architecture / BIM", supervisor: "Maya Chen", status: "Submitted", hours: 40.0, lastSaved: "Today 11:05 AM" },
    { name: "Devon Ortiz, LSIT", dept: "Land Surveying", supervisor: "Travis Kowalski", status: "Not Started", hours: 0.0, lastSaved: "—" },
    { name: "Priya Nair, SE", dept: "Structural", supervisor: "Scott Henderson", status: "In Progress", hours: 31.5, lastSaved: "Today 9:22 AM" },
    { name: "Elena Vance, AIA", dept: "Architecture", supervisor: "Scott Henderson", status: "Submitted", hours: 42.0, lastSaved: "Today 10:15 AM" },
    { name: "Samir Patel, PE", dept: "Civil Engineering", supervisor: "Jordan Ellis", status: "Not Started", hours: 0.0, lastSaved: "—" },
    { name: "Rachel Cho", dept: "Survey Crew Chief", supervisor: "Travis Kowalski", status: "In Progress", hours: 16.0, lastSaved: "Tue 6:05 PM" },
  ],
};
