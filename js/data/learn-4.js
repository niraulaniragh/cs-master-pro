/**
 * learn-4.js - the "learn it" layer for the notes (part 4 of 4):
 * Networks and The bigger picture. Same shape as learn-1.js.
 */
window.NOTES_LEARN = window.NOTES_LEARN || {};

NOTES_LEARN['networks'] = {
    'Network Types (LAN/WAN)': {
        simple: `A <b>LAN</b> (local area network) covers a <b>small area</b> such as a home, school or office, and its hardware is usually owned by the organisation. A <b>WAN</b> (wide area network) connects networks over a <b>large area</b>, across cities or countries, often using lines rented from telecoms companies; the internet is the largest WAN. A <b>PAN</b> (personal area network) links one person's own devices close by, such as a phone and earbuds over Bluetooth. Two usage models: <b>client–server</b> (a central server provides files and services to clients, which makes management and backups easier) and <b>peer-to-peer</b> (every computer is equal and shares directly; cheap and simple, but harder to manage).`,
        picture: `LAN = the paths around a school campus. WAN = the motorways between cities. PAN = the space around your desk.`,
        mistakes: [
            `Telling LAN and WAN apart only by size, without saying who owns the connections.`,
            `Saying peer-to-peer networks have a server. They don't: every computer is equal.`
        ],
        check: [
            { q: `A smartwatch connects to a phone over Bluetooth. What type of network is this?`, o: [`LAN`, `WAN`, `PAN`, `The internet`], a: 2, why: `A personal area network links one person's own devices over a very short distance.` },
            { q: `Which is an advantage of a client–server network?`, o: [`No central server is needed`, `Backups and security can be managed centrally`, `It's the cheapest to set up`, `All computers are equal`], a: 1, why: `With a central server, files, backups, security and updates can all be managed in one place.` }
        ],
        exam: {
            cmd: 'Explain', marks: 4,
            q: `Explain why the computers in a school are connected in a network.`,
            points: [`Students' files are stored centrally …`, `… so they can log in on any computer and get their work`, `Printers and the internet connection can be shared …`, `… which saves money because fewer devices are needed`, `Backups and software updates can be managed centrally …`, `… which saves the technicians time`],
            model: `Students' files are stored on the network, so they can log in on any computer and get their work. Printers and the internet connection can be shared, which saves money because fewer devices are needed. Technicians can also manage backups and software updates centrally, which saves time.`,
            tip: `Give two or three benefits, each followed by what it means for the school.`
        }
    },

    'Data Speeds': {
        simple: `Network speed is measured in <b>bits per second</b>: kbps, Mbps (millions) and Gbps (billions). File sizes are in <b>bytes</b>, so multiply by 8 when you work out transfer times. Time in seconds = file size in bits ÷ speed in bits per second.`,
        picture: `Speeds are quoted in bits, but files are measured in bytes: always convert before you divide.`,
        mistakes: [
            `Forgetting to × 8: a 10 MB file is 80 Mb (megabits).`,
            `Mixing up Mbps (megabits per second) and MBps (megabytes per second).`
        ],
        check: [
            { q: `A 100 MB file is sent at 20 Mbps. How long does it take?`, o: [`5 seconds`, `40 seconds`, `2,000 seconds`, `0.2 seconds`], a: 1, why: `100 MB × 8 = 800 megabits. 800 ÷ 20 = 40 seconds.` },
            { q: `Which unit is used for network speed?`, o: [`MB`, `Mbps`, `MiB`, `GHz`], a: 1, why: `Speeds are measured in bits per second, such as megabits per second (Mbps).` }
        ],
        exam: {
            cmd: 'Calculate', marks: 3,
            q: `A 2.5 GB video is downloaded over a 50 Mbps connection. Calculate how long the download takes, in seconds.`,
            points: [`2.5 GB = 2,500 MB`, `× 8 = 20,000 megabits`, `÷ 50 = 400 seconds`],
            model: `2.5 GB = 2,500 MB. 2,500 × 8 = 20,000 megabits. 20,000 ÷ 50 = 400 seconds.`,
            tip: `Get the units to match first (megabits and megabits per second), then divide. Show each step and give the unit.`
        }
    },

    'Network Topologies': {
        simple: `A <b>topology</b> is the layout of a network. <b>Bus</b>: every device shares one main cable (the backbone); cheap, but slow when busy, and a break in the backbone stops everything. <b>Ring</b>: each device connects to the next in a loop and data travels in one direction; no collisions, but one break can stop the network. <b>Star</b>: every device has its own cable to a central switch; fast and reliable (one cable failing only affects one device), but it needs more cable and the switch is a single point of failure. <b>Mesh</b>: devices connect to many others; very reliable because there are many routes, but expensive.`,
        picture: `Bus = houses along one road. Ring = people holding hands in a circle. Star = spokes of a wheel. Mesh = a spider's web.`,
        mistakes: [
            `Saying that in a star topology one broken cable stops the whole network. Only that device is affected (unless it's the switch that fails).`,
            `Forgetting the cost of a mesh: lots of connections are needed.`
        ],
        check: [
            { q: `In a star topology, what happens if one computer's cable breaks?`, o: [`The whole network fails`, `Only that computer loses its connection`, `Data goes round the other way`, `All the data collides`], a: 1, why: `Each device has its own cable to the switch, so only that device is affected.` },
            { q: `Which topology is most reliable because data has many possible routes?`, o: [`Bus`, `Ring`, `Star`, `Mesh`], a: 3, why: `In a mesh, if one link fails, data can take another route.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `A small office is choosing between a bus and a star topology. Explain one advantage of a star topology for the office.`,
            points: [`If one cable fails, only that device is affected …`, `… so everyone else in the office can keep working`, `(Or) the switch sends data only to the device it's meant for, so there are fewer collisions …`, `… so the network stays fast when it's busy`],
            model: `Each computer has its own cable to the central switch, so if one cable fails only that computer loses its connection and everyone else in the office can keep working.`,
            tip: `Earn the second mark with the consequence for the people in the scenario.`
        }
    },

    'Network Hardware': {
        simple: `<b>Modem</b>: converts between the computer's digital signals and the kind of signal used on the line to the internet service provider. <b>Router</b>: forwards packets between networks using IP addresses, e.g. between a home network and the internet. <b>Switch</b>: connects devices within a LAN and sends data only to the device it's addressed to. <b>Wireless access point (WAP)</b>: lets wireless devices join a wired network. A home "router" box usually combines a modem, router, switch and WAP.`,
        picture: `The router is a post office sorting letters between towns; the switch is the postman delivering to the right house on one street.`,
        mistakes: [
            `Mixing up a switch (within one network) and a router (between networks).`,
            `Saying a modem connects devices together.`
        ],
        check: [
            { q: `Which device forwards data between different networks, such as a home network and the internet?`, o: [`Switch`, `Router`, `WAP`, `Network card`], a: 1, why: `A router directs packets between networks using IP addresses.` },
            { q: `Which device lets a laptop connect wirelessly to a wired LAN?`, o: [`Modem`, `Wireless access point`, `Switch`, `Printer`], a: 1, why: `A wireless access point joins wireless devices to the wired network.` }
        ],
        exam: {
            cmd: 'Describe', marks: 2,
            q: `Describe the role of a switch in a local area network.`,
            points: [`It connects the devices in the LAN together`, `It reads the destination address of incoming data and sends it only to the device it's intended for`],
            model: `A switch connects the devices in a LAN. It reads the destination address of the data it receives and sends it only to the device it's meant for, rather than to every device.`,
            tip: `Say what it connects AND how it decides where data goes.`
        }
    },

    'Mobile Networks': {
        simple: `Mobile networks send data by radio between phones and <b>cell masts</b>. Each generation is faster: <b>3G</b> made mobile internet practical, <b>4G</b> made HD video streaming and video calls normal, and <b>5G</b> brings much higher speeds, much lower <b>latency</b> (delay) and support for far more devices at once, which helps things like self-driving cars and smart cities. Newer generations need more masts and have a shorter range, so coverage takes time to spread.`,
        picture: `Each generation widens the motorway (speed), shortens the queue at the junctions (latency) and lets more cars on (devices).`,
        mistakes: [
            `Saying 5G is just "faster". Its low latency and capacity for many devices matter just as much.`,
            `Confusing mobile data (cell masts) with Wi-Fi (a local wireless access point).`
        ],
        check: [
            { q: `Which is a key advantage of 5G over 4G?`, o: [`It uses cables`, `Lower latency and support for many more devices`, `It doesn't need masts`, `It only works indoors`], a: 1, why: `5G cuts the delay and can serve many more connected devices at once, as well as being faster.` },
            { q: `What does latency mean?`, o: [`Your data allowance`, `The delay before data arrives`, `The size of a file`, `The number of masts`], a: 1, why: `Latency is the delay in a connection. Low latency matters for gaming, video calls and remote control.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `Explain one benefit of 5G for self-driving cars.`,
            points: [`5G has very low latency (or high speed)`, `… so cars can send and receive information about traffic and hazards almost instantly and react in time`],
            model: `5G has very low latency, so a self-driving car can receive information about hazards and other vehicles almost instantly and react in time.`,
            tip: `Match the 5G feature (speed, latency, number of devices) to the need in the scenario.`
        }
    },

    'Protocols': {
        simple: `A <b>protocol</b> is a set of <b>rules</b> for how devices communicate, so equipment from different makers can work together. <b>Ethernet</b>: wired LANs. <b>Wi-Fi</b>: wireless LANs. <b>TCP</b>: splits data into numbered packets and makes sure they all arrive and are put back in order. <b>IP</b>: addresses and routes the packets. <b>HTTP</b>: web pages. <b>HTTPS</b>: web pages, encrypted. <b>FTP</b>: transferring files. <b>SMTP</b>: sending email. <b>POP3</b>: downloads email to one device (usually removing it from the server). <b>IMAP</b>: keeps email on the server so every device stays in sync.`,
        picture: `Protocols are like the rules of the road: everyone drives on the same side, so the traffic flows.`,
        mistakes: [
            `Mixing up POP3 and IMAP.`,
            `Saying HTTPS stops a website being hacked. It encrypts the data travelling between the browser and the server.`,
            `Saying SMTP receives email. It sends it.`
        ],
        check: [
            { q: `You read email on your phone and your laptop and want both to stay in sync. Which protocol?`, o: [`POP3`, `IMAP`, `SMTP`, `FTP`], a: 1, why: `IMAP keeps messages on the server, so every device sees the same, up-to-date mailbox.` },
            { q: `What does HTTPS add to HTTP?`, o: [`Faster loading`, `Encryption of the data between the browser and the server`, `Email support`, `File compression`], a: 1, why: `HTTPS encrypts the data, so passwords and card details can't be understood if they are intercepted.` }
        ],
        exam: {
            cmd: 'State', marks: 3,
            q: `State the purpose of each protocol: (i) SMTP (ii) FTP (iii) HTTPS.`,
            points: [`SMTP: sending email`, `FTP: transferring files between computers`, `HTTPS: transferring web pages securely, using encryption`],
            model: `SMTP is used to send email. FTP is used to transfer files between computers. HTTPS transfers web pages securely by encrypting the data.`,
            tip: `Be specific. "Email" alone isn't enough for SMTP: say it sends email.`
        }
    },

    'TCP/IP Layers': {
        simple: `Network communication is split into <b>four layers</b>, each with its own job and its own protocols. Data passes down the layers when sent and up them when received. <b>Application</b>: the protocols programs use (HTTP, HTTPS, FTP, SMTP, IMAP, POP3). <b>Transport</b>: TCP splits data into numbered packets and makes sure they arrive and are reassembled in order. <b>Network</b>: IP adds the source and destination addresses and routes packets between networks. <b>Data link</b>: sends the data across the physical connection (Ethernet, Wi-Fi). Because each layer is separate, one can be changed without changing the others.`,
        picture: `Posting a long letter: you write it (application), split it into numbered pages (transport), address each envelope (network), and the van delivers them (data link).`,
        mistakes: [
            `Putting a protocol in the wrong layer: HTTP is application; IP is network.`,
            `Getting the order wrong. From the top: application, transport, network, data link.`
        ],
        check: [
            { q: `Which layer splits data into packets and makes sure they arrive in order?`, o: [`Application`, `Transport`, `Network`, `Data link`], a: 1, why: `The transport layer (TCP) splits data into numbered packets, reassembles them, and asks again for any that are missing.` },
            { q: `Which layer does IP belong to?`, o: [`Application`, `Transport`, `Network`, `Data link`], a: 2, why: `IP addresses and routes packets between networks, which is the job of the network layer.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `Explain one benefit of using a layered protocol stack.`,
            points: [`Each layer has its own job and is self-contained`, `… so one layer can be changed (e.g. Wi-Fi instead of Ethernet) without changing the others / different makers can build compatible products for each layer`],
            model: `Each layer does one job and only passes data to the layers next to it, so a protocol in one layer, such as Wi-Fi replacing Ethernet, can be changed without changing the others.`,
            tip: `Learn the four layers in order with two protocols each. That one list answers lots of questions.`
        }
    },

    'The Internet & the WWW': {
        simple: `The <b>internet</b> is the worldwide network of networks: the cables, routers and servers that connect them. The <b>World Wide Web (WWW)</b> is a <b>service that runs on the internet</b>: the collection of web pages, linked by hyperlinks, stored on <b>web servers</b> and viewed in a browser using <b>HTTP or HTTPS</b>. Pages are written in <b>HTML</b> and found by their <b>URL</b> (web address). An <b>ISP</b> (internet service provider) connects homes and businesses to the internet.`,
        picture: `The internet is the road network; the web is one of the services that use it (email is another).`,
        mistakes: [
            `Using "internet" and "web" as if they mean the same thing.`,
            `Saying a URL is an IP address. DNS turns the domain name in a URL into an IP address.`
        ],
        check: [
            { q: `Which of these is part of the WWW rather than the internet's infrastructure?`, o: [`Routers`, `Undersea cables`, `Web pages linked by hyperlinks`, `Cell masts`], a: 2, why: `The web is the collection of linked pages; cables and routers are the internet's infrastructure.` },
            { q: `What does an ISP provide?`, o: [`Web pages`, `A connection to the internet`, `Antivirus software`, `Only domain names`], a: 1, why: `An internet service provider connects its customers to the internet.` }
        ],
        exam: {
            cmd: 'Describe', marks: 2,
            q: `Describe the difference between the internet and the World Wide Web.`,
            points: [`The internet is a global network of connected networks (the infrastructure)`, `The WWW is a collection of web pages stored on web servers and accessed over the internet using a browser / HTTP`],
            model: `The internet is the global network of connected networks and the hardware that links them, whereas the World Wide Web is a collection of linked web pages stored on web servers, which is accessed over the internet using a browser and HTTP.`,
            tip: `Make each half of the answer about one of the two things. "Whereas" helps.`
        }
    },

    'IP Addresses & DNS': {
        simple: `Every device on a network needs a unique <b>IP address</b> so packets can be routed to it. <b>IPv4</b> addresses are 32 bits, written as four denary numbers from 0 to 255 (e.g. 192.168.0.12); there are only about 4.3 billion, and they have run out. <b>IPv6</b> addresses are 128 bits, written as eight groups of four hex digits separated by colons, giving a vast number of addresses. Standards mean every device worldwide uses the same format. <b>DNS</b> (domain name system) translates domain names such as www.example.com into IP addresses.`,
        picture: `DNS is your phone's contacts list: you tap a name and it finds the number.`,
        mistakes: [
            `Writing a part of an IPv4 address above 255. Each part is only 8 bits.`,
            `Saying IPv6 was introduced for speed. It was introduced because IPv4 addresses ran out.`
        ],
        check: [
            { q: `Which is a valid IPv4 address?`, o: [`192.168.1.300`, `10.0.0.255`, `256.1.1.1`, `1.2.3`], a: 1, why: `It needs four numbers, each from 0 to 255. 300 and 256 are too big, and 1.2.3 only has three parts.` },
            { q: `Why was IPv6 introduced?`, o: [`To make the internet faster`, `IPv4 doesn't have enough addresses for every device`, `To replace DNS`, `To encrypt data`], a: 1, why: `IPv4's 32 bits allow about 4.3 billion addresses, which isn't enough for today's devices. IPv6 uses 128 bits.` }
        ],
        exam: {
            cmd: 'Describe', marks: 3,
            q: `Describe how DNS is used when a user types a web address into a browser.`,
            points: [`The browser sends the domain name to a DNS server`, `The DNS server looks up the matching IP address (asking other DNS servers if it doesn't have it)`, `The IP address is sent back, and the browser uses it to request the page from the web server`],
            model: `The browser sends the domain name to a DNS server. The server looks up the matching IP address, asking other DNS servers if it doesn't have it, and sends it back. The browser then uses the IP address to request the page from the web server.`,
            tip: `Describe the sequence: request → look up → reply → connect.`
        }
    },

    'Network Security': {
        simple: `Networks hold valuable data, so they must be protected. The spec's main methods: <b>access control</b> (user accounts and permissions, so each person can only reach what they need), <b>authentication</b> (proving who you are with passwords, biometrics or a code sent to your phone), <b>physical security</b> (locks, ID cards and CCTV for server rooms) and <b>firewalls</b> (hardware or software that checks traffic coming in and going out against a set of rules and blocks anything not allowed).`,
        picture: `A building with a guard at the gate (firewall), ID badges (authentication), keys that only open certain rooms (access control) and locked doors (physical security).`,
        mistakes: [
            `Saying a firewall removes viruses. It filters traffic; anti-malware removes viruses.`,
            `Writing just "use a password". Be specific: strong passwords, changed regularly, with two-factor authentication.`
        ],
        check: [
            { q: `What does a firewall do?`, o: [`Removes viruses from files`, `Checks network traffic and blocks anything that breaks its rules`, `Backs up data`, `Encrypts hard disks`], a: 1, why: `A firewall filters the traffic in and out of a network, blocking anything that doesn't match its rules.` },
            { q: `Giving students read-only access to a shared folder is an example of…`, o: [`Physical security`, `Access control`, `Encryption`, `Penetration testing`], a: 1, why: `Access control sets what each user is allowed to see and do.` }
        ],
        exam: {
            cmd: 'Describe', marks: 4,
            q: `A hospital stores patient records on its network. Describe two methods it could use to protect the records.`,
            points: [`Method 1 named, e.g. access levels (permissions)`, `Described, e.g. only the doctors and nurses treating a patient can open their record; reception staff can't`, `Method 2 named, e.g. a firewall / two-factor authentication / locked server room`, `Described, e.g. the firewall checks traffic from the internet and blocks unauthorised connections`],
            model: `Access levels: each member of staff gets permissions to match their role, so only the doctors and nurses treating a patient can open their medical record. A firewall: it checks all traffic between the hospital network and the internet and blocks unauthorised connections.`,
            tip: `Name the method, then describe how it works in this scenario. Two names with no description score half marks at most.`
        }
    },

    'Security Threats': {
        simple: `Cyber attacks exploit <b>technical weaknesses</b> or <b>human behaviour</b>. <b>Social engineering</b> tricks people: <b>phishing</b> (fake emails or messages that try to get your details), <b>shoulder surfing</b> (watching someone type a PIN or password) and <b>pharming</b> (redirecting people from a real website to a fake one, even when they type the correct address). Technical weaknesses include <b>unpatched software</b> with known holes, infected <b>USB devices</b> and other <b>digital devices</b>, and <b>eavesdropping</b> (intercepting data as it travels, e.g. over unencrypted Wi-Fi).`,
        picture: `Phishing is a stranger phoning and pretending to be your bank. Pharming is someone secretly changing the road signs so you drive to a fake bank.`,
        mistakes: [
            `Mixing up phishing (you're sent a fake link) and pharming (you type the right address but end up on a fake site).`,
            `Describing an attack without its effect: what is stolen and what the attacker does with it.`
        ],
        check: [
            { q: `A user types their bank's correct web address but is taken to a fake copy of the site. What is this?`, o: [`Phishing`, `Pharming`, `Shoulder surfing`, `Eavesdropping`], a: 1, why: `Pharming redirects traffic from a genuine address to a fake website, even when the address is typed correctly.` },
            { q: `Why is unpatched software a risk?`, o: [`It uses more storage`, `Attackers can exploit its known security weaknesses`, `It runs more slowly`, `It can't connect to the internet`], a: 1, why: `Patches fix known weaknesses. Without them, attackers can use the published flaws.` }
        ],
        exam: {
            cmd: 'Describe', marks: 3,
            q: `Describe how a phishing attack works.`,
            points: [`An email or message is sent that pretends to come from a trusted organisation, such as a bank`, `It urges the user to click a link, reply or open an attachment`, `A fake site or form collects personal details (passwords, bank details), which the attacker then uses`],
            model: `The attacker sends an email that seems to come from a trusted organisation such as a bank. It urges the user to click a link to "confirm" their account. The link leads to a fake website that collects their login details, which the attacker then uses.`,
            tip: `Describe the steps of the attack in order, including what the criminal gets at the end.`
        }
    },

    'Security Prevention': {
        simple: `Protecting software starts at the <b>design stage</b>: plan security in from the start, such as which data is stored and who can reach it. <b>Secure coding</b>: validate all input and avoid bad programming practices. <b>Code reviews</b>: other programmers check the code for weaknesses. <b>Modular testing</b>: test each module, including with deliberately bad input. <b>Audit trails</b>: logs of who did what and when, so suspicious activity can be traced. <b>Securing the operating system</b>: install updates, remove unused services and use strong admin passwords. Add good network security (firewalls, access control) and train staff to spot attacks.`,
        picture: `Building a house with good locks fitted from the start is easier than adding them after a burglary.`,
        mistakes: [
            `Thinking security is only added after the program is finished.`,
            `Forgetting the people: many attacks target behaviour, so staff training matters.`
        ],
        check: [
            { q: `What is an audit trail?`, o: [`A backup copy of a database`, `A record of who accessed or changed data, and when`, `A list of passwords`, `A type of firewall`], a: 1, why: `An audit trail logs actions, so unusual activity can be spotted and traced to a user.` },
            { q: `Why should all user input be validated?`, o: [`To make the program faster`, `To stop malicious input, such as code typed into a form, from being processed`, `To compress data`, `To make the program look better`], a: 1, why: `Attackers type commands or code into input boxes. Validation rejects anything that isn't expected.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `Explain how code reviews can help protect software from cyber attacks.`,
            points: [`Other programmers check the code before it is released`, `… so weaknesses and bad practices (e.g. missing validation) are found and fixed before attackers can exploit them`],
            model: `Other programmers read through the code before it's released, so security weaknesses such as missing input validation are found and fixed before attackers can exploit them.`,
            tip: `Every prevention answer should say which weakness the method removes.`
        }
    },

    'Finding & Fixing Weaknesses': {
        simple: `Organisations look for weaknesses <b>before</b> criminals find them. <b>Penetration testing</b>: authorised experts deliberately attack the system to find vulnerabilities. <b>Ethical hacking</b>: hacking with the owner's permission to improve security (penetration testing is one kind). <b>Commercial analysis tools</b>: software that automatically scans systems for known weaknesses, such as missing updates. <b>Reviewing network and user policies</b>: checking that rules on passwords, access levels and acceptable use are suitable and are being followed.`,
        picture: `Hiring a locksmith to try to break into your own house, so you know which locks to upgrade.`,
        mistakes: [
            `Calling penetration testing illegal hacking. It is authorised.`,
            `Forgetting that testing only helps if the weaknesses found are then fixed.`
        ],
        check: [
            { q: `What makes hacking "ethical"?`, o: [`It's done at night`, `It's done with the owner's permission, to improve security`, `It uses special software`, `No data is accessed`], a: 1, why: `Ethical hackers have permission and report what they find so it can be fixed.` },
            { q: `Which method uses software to scan automatically for known weaknesses?`, o: [`Shoulder surfing`, `Commercial analysis tools`, `Phishing`, `An audit trail`], a: 1, why: `Vulnerability scanners check systems against lists of known weaknesses.` }
        ],
        exam: {
            cmd: 'State what is meant by', marks: 2,
            q: `State what is meant by penetration testing.`,
            points: [`An authorised, simulated attack on a system, carried out with the owner's permission`, `To find vulnerabilities so they can be fixed before real attackers exploit them`],
            model: `Penetration testing is a simulated attack on a system, carried out with the owner's permission, to find weaknesses so they can be fixed before criminals exploit them.`,
            tip: `Include both how (an authorised attack) and why (to find weaknesses to fix).`
        }
    }
};

NOTES_LEARN['bigger-picture'] = {
    'Environmental Impact': {
        simple: `Technology affects the environment and our health. <b>Energy</b>: devices and huge data centres use a lot of electricity (including for cooling), often from fossil fuels. <b>Resources</b>: devices need rare metals that have to be mined, and e-waste is often dumped, releasing toxic materials; replacing devices often makes this worse. <b>Health</b>: eye strain, repetitive strain injury, poor posture, less exercise and poor sleep. But technology also helps: smart thermostats save energy, video calls replace journeys, and sensors monitor pollution.`,
        picture: `Every phone has a hidden cost: the mine its metals came from, and the landfill it might end up in.`,
        mistakes: [
            `Writing only negatives in a "Discuss" question. The marks reward both sides.`,
            `Being vague ("it's bad for the planet"). Name the impact: energy use, mining, e-waste.`
        ],
        check: [
            { q: `Which is a positive environmental impact of technology?`, o: [`E-waste going to landfill`, `Video calls replacing journeys`, `Mining rare metals`, `Data centres using electricity`], a: 1, why: `Video calls can replace journeys, saving fuel and emissions.` },
            { q: `Why is e-waste a problem?`, o: [`It's too light to recycle`, `Devices contain toxic materials that can pollute land and water if dumped`, `It takes up memory`, `It's always recycled anyway`], a: 1, why: `Old devices contain hazardous substances such as lead and mercury.` }
        ],
        exam: {
            cmd: 'Discuss', marks: 6,
            q: `Discuss the impact of smartphones on the environment.`,
            points: [`Making them uses rare metals that must be mined, which damages the environment`, `People replace phones often, creating e-waste that can release toxic materials`, `Charging phones, and running the data centres behind apps, uses energy`, `Positive: one phone replaces many devices (camera, sat-nav, music player), saving resources`, `Positive: e-tickets, online banking and video calls cut paper use and travel`, `Both sides are covered, applied to smartphones, ideally with a conclusion`],
            model: `Making smartphones requires rare metals that have to be mined, which damages the environment, and many people replace their phones every two or three years, creating e-waste that can release toxic materials. Charging phones and powering the data centres behind apps also uses energy. On the other hand, one smartphone replaces many separate devices, such as a camera, sat-nav and music player, which saves resources, and e-tickets, online banking and video calls reduce paper use and travel. Overall, the impact depends heavily on how long people keep their phones and whether they are recycled.`,
            tip: `6-mark "Discuss" answers are marked on quality: several developed points, both sides, applied to the scenario, in clear paragraphs. A short conclusion helps.`
        }
    },

    'Ethical Issues': {
        simple: `Ethics is about what is <b>right and fair</b>, not just what is legal. The spec's areas: <b>privacy</b> (data collection, tracking, CCTV and social media: who can see your data and what they do with it), <b>inclusion</b> (the digital divide: people without devices, internet access or skills, or with disabilities, can be left out, and accessible design helps) and <b>professionalism</b> (people who work in computing should be honest and competent, keep information confidential and act in the public interest).`,
        picture: `Just because a company can track everything you do doesn't mean it should.`,
        mistakes: [
            `Confusing ethical issues with legal ones. Something can be legal and still be unethical.`,
            `Answering with opinions ("it's wrong") instead of explaining who is affected and how.`
        ],
        check: [
            { q: `Which is an example of the digital divide?`, o: [`A company using cloud storage`, `Older people without internet access being unable to book appointments online`, `A website using HTTPS`, `A programmer writing comments`], a: 1, why: `The digital divide is the gap between people who can and can't access or use technology.` },
            { q: `A developer hides a known bug from a client to meet a deadline. Which issue is this?`, o: [`Privacy`, `Professionalism`, `Inclusion`, `Licensing`], a: 1, why: `Being honest about the quality of your work is part of acting professionally.` }
        ],
        exam: {
            cmd: 'Discuss', marks: 6,
            q: `A supermarket uses loyalty cards to collect data about what customers buy. Discuss the ethical issues.`,
            points: [`Privacy: detailed profiles of customers' habits are built, often without them realising`, `The data might be shared with or sold to other companies`, `The data could be leaked in a cyber attack`, `Benefit: customers get discounts and personalised offers`, `Benefit: the shop can stock what customers want and reduce waste`, `Balanced discussion applied to the supermarket, ending with a judgement`],
            model: `The supermarket can build a detailed picture of each customer's habits, including sensitive purchases such as medicines, and customers may not realise how much is collected. The data could be shared with other companies or leaked in a cyber attack. However, customers choose to join in return for discounts and personalised offers, and the shop can use the data to stock the products people want and reduce waste. The scheme can be ethical if the supermarket is open about what it collects and keeps it secure.`,
            tip: `Think about each group affected: the customers, the company and society. Cover both sides and finish with a judgement.`
        }
    },

    'Copyright & Licensing': {
        simple: `<b>Intellectual property</b> is original creative work such as software, music and designs. <b>Copyright</b> protects the work itself from being copied or shared without permission; it applies automatically. A <b>patent</b> protects an invention or new technical idea, and has to be applied for. A <b>licence</b> says what users may do: <b>proprietary</b> (closed source: usually paid for, and you can't see or change the code) or <b>open source</b> (the source code can be viewed, changed and shared, often for free). <b>Cyber-security laws</b> make unauthorised access to computers and data a crime.`,
        picture: `Copyright protects the song; a patent protects the new kind of speaker it's played on.`,
        mistakes: [
            `Saying open source means "no rules". Open-source licences have conditions too.`,
            `Mixing up copyright (protects a work, automatic) and patents (protect inventions, applied for).`
        ],
        check: [
            { q: `What protects a new invention, such as a new type of touchscreen?`, o: [`Copyright`, `A patent`, `An open-source licence`, `A trademark`], a: 1, why: `Patents protect inventions and technical ideas. Copyright protects created works such as code and music.` },
            { q: `Which is a feature of open-source software?`, o: [`The source code can be viewed and changed`, `It is always paid for`, `The code is hidden`, `It can't be shared`], a: 0, why: `Open-source software makes its source code available so users can study, change and share it.` }
        ],
        exam: {
            cmd: 'Compare', marks: 4,
            q: `Compare proprietary software and open-source software.`,
            points: [`Open source: the code can be viewed and changed, whereas proprietary code is hidden`, `Open source is often free, whereas proprietary software usually needs a paid licence`, `Proprietary usually has official support and updates, whereas open source often relies on community support`, `Open source can be adapted to the user's needs, whereas proprietary software can only be used as supplied`],
            model: `Open-source software lets users view and change the source code, whereas proprietary software keeps it hidden. Open source is often free, whereas proprietary software usually needs a paid licence. Proprietary software usually comes with official support and regular updates, whereas open-source software often relies on community support.`,
            tip: `Each comparison point needs both types in the same sentence. Use "whereas".`
        }
    },

    'Artificial Intelligence': {
        simple: `<b>Artificial intelligence (AI)</b> is when computers carry out tasks that normally need human intelligence, such as recognising speech and images, making decisions and translating. <b>Machine learning</b> is the most common approach: the program learns patterns from large amounts of training data instead of following rules written by hand. It's used in voice assistants, medical scans, recommendations and self-driving cars. Issues include <b>bias</b> (biased training data gives unfair results), <b>accountability</b> (who is responsible for a wrong decision?), jobs, privacy and misinformation such as deepfakes.`,
        picture: `Like learning to recognise dogs by being shown thousands of photos, rather than being given a written definition of "dog".`,
        mistakes: [
            `Saying AI "thinks like a human". It finds patterns in data.`,
            `Forgetting bias: an AI is only as fair as the data it learned from.`
        ],
        check: [
            { q: `What does machine learning need in order to learn patterns?`, o: [`A faster clock speed`, `Large amounts of training data`, `A human to write every rule`, `An internet connection`], a: 1, why: `Machine learning finds patterns in example data, so it needs lots of it, and the data must be good quality.` },
            { q: `An AI that screens job applications rejects more women because past hiring data favoured men. What is this?`, o: [`Overflow`, `Bias`, `Encryption`, `Abstraction`], a: 1, why: `Biased training data leads to biased decisions.` }
        ],
        exam: {
            cmd: 'Discuss', marks: 6,
            q: `Discuss the use of AI to help doctors diagnose illnesses from medical scans.`,
            points: [`AI can analyse scans very quickly, cutting waiting times`, `It can spot patterns humans might miss, and it doesn't get tired`, `It may be biased if it was trained on scans from a limited group of patients`, `Accountability: who is responsible if the AI gives a wrong diagnosis?`, `Privacy: training needs large amounts of sensitive patient data`, `Balanced conclusion, e.g. best used to support doctors rather than replace them`],
            model: `AI can analyse scans much faster than a doctor and doesn't get tired, so patients could be diagnosed sooner, and it may spot small patterns that people miss. However, if it was trained on scans from a limited group of patients, it may be less accurate for others. It's also unclear who is responsible if the AI makes a mistake, and training it needs large amounts of sensitive patient data, which must be kept private. Overall, AI is most useful as a tool that supports doctors rather than replacing them.`,
            tip: `Strong 6-mark answers explain each point rather than just listing it, cover benefits and drawbacks, and reach a conclusion.`
        }
    },

    'Emerging Trends': {
        simple: `The spec names four emerging technologies. <b>Quantum computing</b> uses qubits, which can be in a combination of 0 and 1 at the same time, so some problems (such as simulating molecules or breaking certain kinds of encryption) could be solved far faster. <b>DNA computing</b> uses DNA molecules to store data and do calculations; DNA can hold an enormous amount of data in a tiny space. <b>Artificial intelligence</b> (see its own section). <b>Nanotechnology</b> builds things at the scale of atoms and molecules (a nanometre is a billionth of a metre), such as smaller components, medical nanobots and stronger materials.`,
        picture: `Quantum computers aren't faster at everything. They're like a special tool that is brilliant at a few jobs.`,
        mistakes: [
            `Saying quantum computers will replace ordinary computers for everything. They're only faster for certain problems.`,
            `Vague answers like "it's the future". Say what it does and give one real use.`
        ],
        check: [
            { q: `What is special about a qubit?`, o: [`It's faster than a bit`, `It can be in a combination of 0 and 1 at the same time`, `It stores text`, `It's made of DNA`], a: 1, why: `Superposition lets a qubit represent 0 and 1 at once, so a quantum computer can work through many possibilities together.` },
            { q: `Why is DNA interesting for storing data?`, o: [`It's very fast to read`, `It can store huge amounts of data in a tiny space for a long time`, `It's electronic`, `It's cheap to write`], a: 1, why: `DNA is incredibly dense and long-lasting, although reading and writing it is currently slow and expensive.` }
        ],
        exam: {
            cmd: 'Explain', marks: 2,
            q: `Explain one possible impact of quantum computing on cyber security.`,
            points: [`Quantum computers could solve some problems far faster than today's computers`, `… so some encryption used today could be broken quickly, and new, stronger encryption will be needed`],
            model: `Quantum computers could solve certain mathematical problems far faster than ordinary computers, so some of the encryption used today could be broken quickly, meaning new, stronger encryption methods will be needed.`,
            tip: `Keep emerging-technology answers concrete: what it is, what it makes possible, and one impact.`
        }
    },

    'Automation & Robotics': {
        simple: `<b>Automation</b> means machines and software doing tasks that people used to do: robots in factories, self-service checkouts, chatbots, warehouse robots and self-driving vehicles. Benefits: faster, more accurate and consistent, able to work 24/7, and able to do dangerous jobs. Drawbacks: some jobs are lost (especially routine ones), set-up costs are high, and new jobs need new skills, such as maintaining and programming the machines.`,
        picture: `A robot welder makes the same perfect weld at 3 a.m. as at 3 p.m.`,
        mistakes: [
            `Only writing "robots take jobs". Automation also creates new jobs and removes dangerous ones.`,
            `Giving benefits for the wrong group (e.g. the workers when the question asks about the company).`
        ],
        check: [
            { q: `Which is a benefit of using robots in a car factory?`, o: [`They never need maintenance`, `They can work continuously with consistent quality`, `They are cheap to buy`, `They raise no ethical issues`], a: 1, why: `Robots can work 24/7 without tiring, and every weld is the same.` },
            { q: `Which is a drawback of automation?`, o: [`More consistent products`, `Some workers may lose their jobs or need retraining`, `Dangerous tasks done by machines`, `Faster production`], a: 1, why: `Routine jobs can be replaced, so workers may need new skills.` }
        ],
        exam: {
            cmd: 'Explain', marks: 4,
            q: `A warehouse replaces some workers with robots. Explain one benefit and one drawback of this for the company.`,
            points: [`Benefit: robots can work 24 hours a day without breaks`, `… so more orders can be processed / wage costs fall over time`, `Drawback: robots are expensive to buy, install and maintain`, `… so it may take years before the savings cover the cost / staff need training to run them`],
            model: `Robots can work 24 hours a day without breaks, so the warehouse can process more orders. However, they are expensive to buy, install and maintain, so it may take years before the savings pay for them.`,
            tip: `The benefit and drawback must be for the group named in the question (the company here, not the workers).`
        }
    },

    'Digital Currency': {
        simple: `Digital currencies exist only electronically. <b>Cryptocurrencies</b> such as Bitcoin aren't controlled by a bank or a government; transactions are recorded on a <b>blockchain</b>, a shared record copied across many computers, which makes past transactions very hard to change. Benefits: fast international payments without a bank in the middle. Problems: prices rise and fall wildly, they can be used for crime and scams, a lost key means lost money, and some (those using "proof of work") use huge amounts of electricity.`,
        picture: `A blockchain is like a notebook that thousands of people hold identical copies of: changing one copy fools no one.`,
        mistakes: [
            `Saying cryptocurrency is completely anonymous. Blockchain transactions are public, even if they aren't always linked to names.`,
            `Forgetting the environmental impact of some cryptocurrencies.`
        ],
        check: [
            { q: `What is a blockchain?`, o: [`A type of firewall`, `A shared record of transactions copied across many computers`, `A bank account`, `A compression method`], a: 1, why: `A blockchain is a shared ledger: many computers hold a copy, so changing past records is extremely difficult.` },
            { q: `Why do some cryptocurrencies harm the environment?`, o: [`They are printed on paper`, `Creating ("mining") them uses huge amounts of electricity`, `They create e-waste immediately`, `They need satellites`], a: 1, why: `Proof-of-work mining keeps vast numbers of computers running constantly, using a lot of electricity.` }
        ],
        exam: {
            cmd: 'State', marks: 2,
            q: `State two risks of using a cryptocurrency.`,
            points: [`Its value can change very quickly`, `If the key or password is lost, the money can't be recovered`, `No bank or government protects you if something goes wrong; it's a target for scams and hackers`],
            model: `Its value can rise or fall very quickly, and if you lose your key, the money is lost for good.`,
            tip: `Digital currency isn't named in the 4CP0 spec, but it's a useful example of an emerging trend with ethical and environmental impacts.`
        }
    }
};

// Exam skills: short checks on the exam-tips pages (no separate exam question there)
NOTES_LEARN['exam-tips'] = {
    'Command Words': {
        simple: `The command word is the instruction in the question. <b>State</b>, <b>Give</b> and <b>Name</b> want short facts. <b>Describe</b> wants linked statements about what something is or how it works. <b>Explain</b> wants reasons. <b>Compare</b> wants both things in every point. <b>Discuss</b>, <b>Evaluate</b> and <b>Assess</b> want a balanced, extended answer, with a judgement for Evaluate and Assess.`,
        mistakes: [
            `Describing when the question says explain: no reasons means lost marks.`,
            `Writing one-sided points in a Compare question.`,
            `Writing a long paragraph for a 1-mark State question, using time you need later.`
        ],
        check: [
            { q: `Which command word always needs a reason or justification in the answer?`, o: [`State`, `Describe`, `Explain`, `Name`], a: 2, why: `Explain answers must include reasoning, and at least one mark is for it. Describe answers don't need reasons.` },
            { q: `"Compare a LAN and a WAN." (2 marks) Which answer fits the command word?`, o: [`A LAN covers a small area.`, `A LAN covers a small area, whereas a WAN covers a large geographical area.`, `A WAN is better than a LAN.`, `LAN stands for local area network.`], a: 1, why: `Compare needs both things in each point. Only this answer mentions both the LAN and the WAN.` }
        ]
    },
    'Answer Templates': {
        simple: `Most answers follow a few patterns: <b>point + "so…"</b> for Explain, <b>"…whereas…"</b> for Compare, <b>"first… then… until…"</b> for a process, and <b>choice + "this is because…"</b> for Identify and justify.`,
        check: [
            { q: `Which linking word turns a point into an explanation?`, o: [`and`, `so`, `also`, `firstly`], a: 1, why: `"So" (or "because", "which means") links the point to its reason or consequence, which is what Explain questions reward.` },
            { q: `Which word is most useful in a Compare answer?`, o: [`whereas`, `firstly`, `finally`, `because`], a: 0, why: `"Whereas" puts both things in the same sentence, so every point is a comparison.` }
        ]
    },
    'Calculation Questions': {
        simple: `Calculations use a few formulas (image size, sound size, number of colours, transfer time) plus unit conversions. Write the formula, put the numbers in, work in bits, convert one step at a time, and finish with the unit.`,
        check: [
            { q: `A file is 3 MB. How many bits is that?`, o: [`24,000,000`, `3,000,000`, `25,165,824`, `375,000`], a: 0, why: `3 MB = 3,000,000 bytes (MB uses 1,000), and × 8 = 24,000,000 bits. 25,165,824 would be 3 MiB in bits.` },
            { q: `What should you write first in a Calculate answer?`, o: [`The final answer`, `The formula`, `The unit`, `A conclusion`], a: 1, why: `The formula shows your method, which can earn marks even if you slip later on.` }
        ]
    },
    'Extended Answers': {
        simple: `6-mark Discuss, Evaluate and Assess questions are marked as a whole. Make several points, explain each one, cover both sides, keep every point about the scenario, and finish with a supported conclusion.`,
        check: [
            { q: `Which plan best suits a 6-mark Discuss question?`, o: [`A bullet list of as many facts as possible`, `Explained points on both sides, applied to the scenario, with a conclusion`, `One point covered in great depth`, `A definition of every key word in the question`], a: 1, why: `Extended answers reward several explained points, balance, use of the scenario and a supported conclusion.` },
            { q: `What does Evaluate require that Describe doesn't?`, o: [`Correct spelling`, `A supported judgement`, `A diagram`, `Bullet points`], a: 1, why: `Evaluate means weighing up strengths and weaknesses and reaching a supported judgement.` }
        ]
    }
};
