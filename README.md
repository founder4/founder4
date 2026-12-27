<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg">
  <img src="assets/header-light.svg" width="100%" alt="Entropy of the Proxmark5 firmware from start to end. It stays high across the code, drops at the command switch and turns jagged at the DES and AES tables.">
</picture>

*My Proxmark5's firmware, measured with FirmLab: the taller the step, the more random the bytes.*

I'm Aarón, a cybersecurity consultant in Spain. At work I do risk and compliance, and lately some offensive security. In my own time I take the firmware out of devices to see how they work.

### What I'm working on

**[proxmark5-mcp](https://github.com/founder4/proxmark5-mcp)** lets you use a Proxmark5 by talking to your AI agent. It reads, sniffs, emulates and writes RFID and NFC cards, and asks you before doing anything that could ruin one.

**[FirmLab](https://github.com/founder4/firmlab)** takes a firmware image and shows what is inside: its structure, files, secrets and known vulnerabilities. It runs on your own machine and says how far each finding has been proven.

**[Proxmark3 client](https://github.com/RfidResearchGroup/proxmark3)**: two of my fixes are merged. One [brings back commands missing from its command list](https://github.com/RfidResearchGroup/proxmark3/pull/4188), and the other makes [`prefs set savepaths` set every path you give it](https://github.com/RfidResearchGroup/proxmark3/pull/4201).

### Background

My bachelor's thesis, a low-cost way to test the security of home IoT devices, won the Cátedra R en Ciberseguridade award for best bachelor's thesis in 2025. I'm now doing the master's in cybersecurity at the universities of A Coruña and Vigo.

I'm an ISO 22301 Lead Auditor and an [Associate of ISC2](https://www.credly.com/badges/5f19d3d8-eb1d-4674-9084-4c5b5bf3de65). You can find me on [LinkedIn](https://www.linkedin.com/in/aarongfilgueira/).
