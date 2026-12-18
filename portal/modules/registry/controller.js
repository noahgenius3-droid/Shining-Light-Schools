const regTemplates={"students":{"headers":["admission","surname","firstName","middleName","gender","birthDate","admissionDate","address","className","department"],"data":"UEsDBBQAAAAAAAAAIQDCT3aAcAIAAHACAAATAAAAW0NvbnRlbnRfVHlwZXNdLnhtbDxUeXBlcyB4bWxucz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3BhY2thZ2UvMjAwNi9jb250ZW50LXR5cGVzIj48RGVmYXVsdCBFeHRlbnNpb249InJlbHMiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtcGFja2FnZS5yZWxhdGlvbnNoaXBzK3htbCIvPjxEZWZhdWx0IEV4dGVuc2lvbj0ieG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24veG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIveGwvd29ya2Jvb2sueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LnNwcmVhZHNoZWV0bWwuc2hlZXQubWFpbit4bWwiLz48T3ZlcnJpZGUgUGFydE5hbWU9Ii94bC93b3Jrc2hlZXRzL3NoZWV0MS54bWwiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtb2ZmaWNlZG9jdW1lbnQuc3ByZWFkc2hlZXRtbC53b3Jrc2hlZXQreG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIveGwvc3R5bGVzLnhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1vZmZpY2Vkb2N1bWVudC5zcHJlYWRzaGVldG1sLnN0eWxlcyt4bWwiLz48L1R5cGVzPlBLAwQUAAAAAAAAACEA/luGcvAAAADwAAAACwAAAF9yZWxzLy5yZWxzPFJlbGF0aW9uc2hpcHMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9wYWNrYWdlLzIwMDYvcmVsYXRpb25zaGlwcyI+PFJlbGF0aW9uc2hpcCBJZD0icklkMSIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9vZmZpY2VEb2N1bWVudCIgVGFyZ2V0PSJ4bC93b3JrYm9vay54bWwiLz48L1JlbGF0aW9uc2hpcHM+UEsDBBQAAAAAAAAAIQAmHv5r5gAAAOYAAAAPAAAAeGwvd29ya2Jvb2sueG1sPHdvcmtib29rIHhtbG5zPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvc3ByZWFkc2hlZXRtbC8yMDA2L21haW4iIHhtbG5zOnI9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMiPjxzaGVldHM+PHNoZWV0IG5hbWU9InN0dWRlbnRzIiBzaGVldElkPSIxIiByOmlkPSJySWQxIi8+PC9zaGVldHM+PC93b3JrYm9vaz5QSwMEFAAAAAAAAAAhABd2WXlwAQAAcAEAABoAAAB4bC9fcmVscy93b3JrYm9vay54bWwucmVsczxSZWxhdGlvbnNoaXBzIHhtbG5zPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvcGFja2FnZS8yMDA2L3JlbGF0aW9uc2hpcHMiPjxSZWxhdGlvbnNoaXAgSWQ9InJJZDEiIFR5cGU9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMvd29ya3NoZWV0IiBUYXJnZXQ9IndvcmtzaGVldHMvc2hlZXQxLnhtbCIvPjxSZWxhdGlvbnNoaXAgSWQ9InJJZDIiIFR5cGU9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMvc3R5bGVzIiBUYXJnZXQ9InN0eWxlcy54bWwiLz48L1JlbGF0aW9uc2hpcHM+UEsDBBQAAAAAAAAAIQBralQgtAMAALQDAAANAAAAeGwvc3R5bGVzLnhtbDxzdHlsZVNoZWV0IHhtbG5zPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvc3ByZWFkc2hlZXRtbC8yMDA2L21haW4iPjxmb250cyBjb3VudD0iMiI+PGZvbnQ+PHN6IHZhbD0iMTEiLz48bmFtZSB2YWw9IkNhbGlicmkiLz48L2ZvbnQ+PGZvbnQ+PGIvPjxjb2xvciByZ2I9IkZGRkZGRkZGIi8+PHN6IHZhbD0iMTEiLz48bmFtZSB2YWw9IkNhbGlicmkiLz48L2ZvbnQ+PC9mb250cz48ZmlsbHMgY291bnQ9IjMiPjxmaWxsPjxwYXR0ZXJuRmlsbCBwYXR0ZXJuVHlwZT0ibm9uZSIvPjwvZmlsbD48ZmlsbD48cGF0dGVybkZpbGwgcGF0dGVyblR5cGU9ImdyYXkxMjUiLz48L2ZpbGw+PGZpbGw+PHBhdHRlcm5GaWxsIHBhdHRlcm5UeXBlPSJzb2xpZCI+PGZnQ29sb3IgcmdiPSJGRjAwNkI0MyIvPjxiZ0NvbG9yIGluZGV4ZWQ9IjY0Ii8+PC9wYXR0ZXJuRmlsbD48L2ZpbGw+PC9maWxscz48Ym9yZGVycyBjb3VudD0iMSI+PGJvcmRlci8+PC9ib3JkZXJzPjxjZWxsU3R5bGVYZnMgY291bnQ9IjEiPjx4ZiBudW1GbXRJZD0iMCIgZm9udElkPSIwIiBmaWxsSWQ9IjAiIGJvcmRlcklkPSIwIi8+PC9jZWxsU3R5bGVYZnM+PGNlbGxYZnMgY291bnQ9IjMiPjx4ZiBudW1GbXRJZD0iMCIgZm9udElkPSIwIiBmaWxsSWQ9IjAiIGJvcmRlcklkPSIwIiB4ZklkPSIwIi8+PHhmIG51bUZtdElkPSI0OSIgZm9udElkPSIwIiBmaWxsSWQ9IjAiIGJvcmRlcklkPSIwIiB4ZklkPSIwIiBhcHBseU51bWJlckZvcm1hdD0iMSIvPjx4ZiBudW1GbXRJZD0iNDkiIGZvbnRJZD0iMSIgZmlsbElkPSIyIiBib3JkZXJJZD0iMCIgeGZJZD0iMCIgYXBwbHlGb250PSIxIiBhcHBseUZpbGw9IjEiLz48L2NlbGxYZnM+PGNlbGxTdHlsZXMgY291bnQ9IjEiPjxjZWxsU3R5bGUgbmFtZT0iTm9ybWFsIiB4ZklkPSIwIiBidWlsdGluSWQ9IjAiLz48L2NlbGxTdHlsZXM+PC9zdHlsZVNoZWV0PlBLAwQUAAAAAAAAACEAqvxMLb0DAAC9AwAAGAAAAHhsL3dvcmtzaGVldHMvc2hlZXQxLnhtbDx3b3Jrc2hlZXQgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9zcHJlYWRzaGVldG1sLzIwMDYvbWFpbiI+PHNoZWV0Vmlld3M+PHNoZWV0VmlldyB3b3JrYm9va1ZpZXdJZD0iMCI+PHBhbmUgeVNwbGl0PSIxIiB0b3BMZWZ0Q2VsbD0iQTIiIGFjdGl2ZVBhbmU9ImJvdHRvbUxlZnQiIHN0YXRlPSJmcm96ZW4iLz48L3NoZWV0Vmlldz48L3NoZWV0Vmlld3M+PGNvbHM+PGNvbCBtaW49IjEiIG1heD0iMTAiIHdpZHRoPSIyMyIgY3VzdG9tV2lkdGg9IjEiIHN0eWxlPSIxIi8+PC9jb2xzPjxzaGVldERhdGE+PHJvdyByPSIxIiBodD0iMjIiIGN1c3RvbUhlaWdodD0iMSI+PGMgcj0iQTEiIHM9IjIiIHQ9ImlubGluZVN0ciI+PGlzPjx0PmFkbWlzc2lvbjwvdD48L2lzPjwvYz48YyByPSJCMSIgcz0iMiIgdD0iaW5saW5lU3RyIj48aXM+PHQ+c3VybmFtZTwvdD48L2lzPjwvYz48YyByPSJDMSIgcz0iMiIgdD0iaW5saW5lU3RyIj48aXM+PHQ+Zmlyc3ROYW1lPC90PjwvaXM+PC9jPjxjIHI9IkQxIiBzPSIyIiB0PSJpbmxpbmVTdHIiPjxpcz48dD5taWRkbGVOYW1lPC90PjwvaXM+PC9jPjxjIHI9IkUxIiBzPSIyIiB0PSJpbmxpbmVTdHIiPjxpcz48dD5nZW5kZXI8L3Q+PC9pcz48L2M+PGMgcj0iRjEiIHM9IjIiIHQ9ImlubGluZVN0ciI+PGlzPjx0PmJpcnRoRGF0ZTwvdD48L2lzPjwvYz48YyByPSJHMSIgcz0iMiIgdD0iaW5saW5lU3RyIj48aXM+PHQ+YWRtaXNzaW9uRGF0ZTwvdD48L2lzPjwvYz48YyByPSJIMSIgcz0iMiIgdD0iaW5saW5lU3RyIj48aXM+PHQ+YWRkcmVzczwvdD48L2lzPjwvYz48YyByPSJJMSIgcz0iMiIgdD0iaW5saW5lU3RyIj48aXM+PHQ+Y2xhc3NOYW1lPC90PjwvaXM+PC9jPjxjIHI9IkoxIiBzPSIyIiB0PSJpbmxpbmVTdHIiPjxpcz48dD5kZXBhcnRtZW50PC90PjwvaXM+PC9jPjwvcm93Pjwvc2hlZXREYXRhPjwvd29ya3NoZWV0PlBLAQIUABQAAAAAAAAAIQDCT3aAcAIAAHACAAATAAAAAAAAAAAAAAAAAAAAAABbQ29udGVudF9UeXBlc10ueG1sUEsBAhQAFAAAAAAAAAAhAP5bhnLwAAAA8AAAAAsAAAAAAAAAAAAAAAAAoQIAAF9yZWxzLy5yZWxzUEsBAhQAFAAAAAAAAAAhACYe/mvmAAAA5gAAAA8AAAAAAAAAAAAAAAAAugMAAHhsL3dvcmtib29rLnhtbFBLAQIUABQAAAAAAAAAIQAXdll5cAEAAHABAAAaAAAAAAAAAAAAAAAAAM0EAAB4bC9fcmVscy93b3JrYm9vay54bWwucmVsc1BLAQIUABQAAAAAAAAAIQBralQgtAMAALQDAAANAAAAAAAAAAAAAAAAAHUGAAB4bC9zdHlsZXMueG1sUEsBAhQAFAAAAAAAAAAhAKr8TC29AwAAvQMAABgAAAAAAAAAAAAAAAAAVAoAAHhsL3dvcmtzaGVldHMvc2hlZXQxLnhtbFBLBQYAAAAABgAGAIABAABHDgAAAAA="},"teachers":{"headers":["account","staffNumber","employmentDate","name","role","email"],"data":"UEsDBBQAAAAAAAAAIQDCT3aAcAIAAHACAAATAAAAW0NvbnRlbnRfVHlwZXNdLnhtbDxUeXBlcyB4bWxucz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3BhY2thZ2UvMjAwNi9jb250ZW50LXR5cGVzIj48RGVmYXVsdCBFeHRlbnNpb249InJlbHMiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtcGFja2FnZS5yZWxhdGlvbnNoaXBzK3htbCIvPjxEZWZhdWx0IEV4dGVuc2lvbj0ieG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24veG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIveGwvd29ya2Jvb2sueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LnNwcmVhZHNoZWV0bWwuc2hlZXQubWFpbit4bWwiLz48T3ZlcnJpZGUgUGFydE5hbWU9Ii94bC93b3Jrc2hlZXRzL3NoZWV0MS54bWwiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtb2ZmaWNlZG9jdW1lbnQuc3ByZWFkc2hlZXRtbC53b3Jrc2hlZXQreG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIveGwvc3R5bGVzLnhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1vZmZpY2Vkb2N1bWVudC5zcHJlYWRzaGVldG1sLnN0eWxlcyt4bWwiLz48L1R5cGVzPlBLAwQUAAAAAAAAACEA/luGcvAAAADwAAAACwAAAF9yZWxzLy5yZWxzPFJlbGF0aW9uc2hpcHMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9wYWNrYWdlLzIwMDYvcmVsYXRpb25zaGlwcyI+PFJlbGF0aW9uc2hpcCBJZD0icklkMSIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9vZmZpY2VEb2N1bWVudCIgVGFyZ2V0PSJ4bC93b3JrYm9vay54bWwiLz48L1JlbGF0aW9uc2hpcHM+UEsDBBQAAAAAAAAAIQCHt5tz5gAAAOYAAAAPAAAAeGwvd29ya2Jvb2sueG1sPHdvcmtib29rIHhtbG5zPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvc3ByZWFkc2hlZXRtbC8yMDA2L21haW4iIHhtbG5zOnI9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMiPjxzaGVldHM+PHNoZWV0IG5hbWU9InRlYWNoZXJzIiBzaGVldElkPSIxIiByOmlkPSJySWQxIi8+PC9zaGVldHM+PC93b3JrYm9vaz5QSwMEFAAAAAAAAAAhABd2WXlwAQAAcAEAABoAAAB4bC9fcmVscy93b3JrYm9vay54bWwucmVsczxSZWxhdGlvbnNoaXBzIHhtbG5zPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvcGFja2FnZS8yMDA2L3JlbGF0aW9uc2hpcHMiPjxSZWxhdGlvbnNoaXAgSWQ9InJJZDEiIFR5cGU9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMvd29ya3NoZWV0IiBUYXJnZXQ9IndvcmtzaGVldHMvc2hlZXQxLnhtbCIvPjxSZWxhdGlvbnNoaXAgSWQ9InJJZDIiIFR5cGU9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMvc3R5bGVzIiBUYXJnZXQ9InN0eWxlcy54bWwiLz48L1JlbGF0aW9uc2hpcHM+UEsDBBQAAAAAAAAAIQBralQgtAMAALQDAAANAAAAeGwvc3R5bGVzLnhtbDxzdHlsZVNoZWV0IHhtbG5zPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvc3ByZWFkc2hlZXRtbC8yMDA2L21haW4iPjxmb250cyBjb3VudD0iMiI+PGZvbnQ+PHN6IHZhbD0iMTEiLz48bmFtZSB2YWw9IkNhbGlicmkiLz48L2ZvbnQ+PGZvbnQ+PGIvPjxjb2xvciByZ2I9IkZGRkZGRkZGIi8+PHN6IHZhbD0iMTEiLz48bmFtZSB2YWw9IkNhbGlicmkiLz48L2ZvbnQ+PC9mb250cz48ZmlsbHMgY291bnQ9IjMiPjxmaWxsPjxwYXR0ZXJuRmlsbCBwYXR0ZXJuVHlwZT0ibm9uZSIvPjwvZmlsbD48ZmlsbD48cGF0dGVybkZpbGwgcGF0dGVyblR5cGU9ImdyYXkxMjUiLz48L2ZpbGw+PGZpbGw+PHBhdHRlcm5GaWxsIHBhdHRlcm5UeXBlPSJzb2xpZCI+PGZnQ29sb3IgcmdiPSJGRjAwNkI0MyIvPjxiZ0NvbG9yIGluZGV4ZWQ9IjY0Ii8+PC9wYXR0ZXJuRmlsbD48L2ZpbGw+PC9maWxscz48Ym9yZGVycyBjb3VudD0iMSI+PGJvcmRlci8+PC9ib3JkZXJzPjxjZWxsU3R5bGVYZnMgY291bnQ9IjEiPjx4ZiBudW1GbXRJZD0iMCIgZm9udElkPSIwIiBmaWxsSWQ9IjAiIGJvcmRlcklkPSIwIi8+PC9jZWxsU3R5bGVYZnM+PGNlbGxYZnMgY291bnQ9IjMiPjx4ZiBudW1GbXRJZD0iMCIgZm9udElkPSIwIiBmaWxsSWQ9IjAiIGJvcmRlcklkPSIwIiB4ZklkPSIwIi8+PHhmIG51bUZtdElkPSI0OSIgZm9udElkPSIwIiBmaWxsSWQ9IjAiIGJvcmRlcklkPSIwIiB4ZklkPSIwIiBhcHBseU51bWJlckZvcm1hdD0iMSIvPjx4ZiBudW1GbXRJZD0iNDkiIGZvbnRJZD0iMSIgZmlsbElkPSIyIiBib3JkZXJJZD0iMCIgeGZJZD0iMCIgYXBwbHlGb250PSIxIiBhcHBseUZpbGw9IjEiLz48L2NlbGxYZnM+PGNlbGxTdHlsZXMgY291bnQ9IjEiPjxjZWxsU3R5bGUgbmFtZT0iTm9ybWFsIiB4ZklkPSIwIiBidWlsdGluSWQ9IjAiLz48L2NlbGxTdHlsZXM+PC9zdHlsZVNoZWV0PlBLAwQUAAAAAAAAACEAr26XpMgCAADIAgAAGAAAAHhsL3dvcmtzaGVldHMvc2hlZXQxLnhtbDx3b3Jrc2hlZXQgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9zcHJlYWRzaGVldG1sLzIwMDYvbWFpbiI+PHNoZWV0Vmlld3M+PHNoZWV0VmlldyB3b3JrYm9va1ZpZXdJZD0iMCI+PHBhbmUgeVNwbGl0PSIxIiB0b3BMZWZ0Q2VsbD0iQTIiIGFjdGl2ZVBhbmU9ImJvdHRvbUxlZnQiIHN0YXRlPSJmcm96ZW4iLz48L3NoZWV0Vmlldz48L3NoZWV0Vmlld3M+PGNvbHM+PGNvbCBtaW49IjEiIG1heD0iNiIgd2lkdGg9IjIzIiBjdXN0b21XaWR0aD0iMSIgc3R5bGU9IjEiLz48L2NvbHM+PHNoZWV0RGF0YT48cm93IHI9IjEiIGh0PSIyMiIgY3VzdG9tSGVpZ2h0PSIxIj48YyByPSJBMSIgcz0iMiIgdD0iaW5saW5lU3RyIj48aXM+PHQ+YWNjb3VudDwvdD48L2lzPjwvYz48YyByPSJCMSIgcz0iMiIgdD0iaW5saW5lU3RyIj48aXM+PHQ+c3RhZmZOdW1iZXI8L3Q+PC9pcz48L2M+PGMgcj0iQzEiIHM9IjIiIHQ9ImlubGluZVN0ciI+PGlzPjx0PmVtcGxveW1lbnREYXRlPC90PjwvaXM+PC9jPjxjIHI9IkQxIiBzPSIyIiB0PSJpbmxpbmVTdHIiPjxpcz48dD5uYW1lPC90PjwvaXM+PC9jPjxjIHI9IkUxIiBzPSIyIiB0PSJpbmxpbmVTdHIiPjxpcz48dD5yb2xlPC90PjwvaXM+PC9jPjxjIHI9IkYxIiBzPSIyIiB0PSJpbmxpbmVTdHIiPjxpcz48dD5lbWFpbDwvdD48L2lzPjwvYz48L3Jvdz48L3NoZWV0RGF0YT48L3dvcmtzaGVldD5QSwECFAAUAAAAAAAAACEAwk92gHACAABwAgAAEwAAAAAAAAAAAAAAAAAAAAAAW0NvbnRlbnRfVHlwZXNdLnhtbFBLAQIUABQAAAAAAAAAIQD+W4Zy8AAAAPAAAAALAAAAAAAAAAAAAAAAAKECAABfcmVscy8ucmVsc1BLAQIUABQAAAAAAAAAIQCHt5tz5gAAAOYAAAAPAAAAAAAAAAAAAAAAALoDAAB4bC93b3JrYm9vay54bWxQSwECFAAUAAAAAAAAACEAF3ZZeXABAABwAQAAGgAAAAAAAAAAAAAAAADNBAAAeGwvX3JlbHMvd29ya2Jvb2sueG1sLnJlbHNQSwECFAAUAAAAAAAAACEAa2pUILQDAAC0AwAADQAAAAAAAAAAAAAAAAB1BgAAeGwvc3R5bGVzLnhtbFBLAQIUABQAAAAAAAAAIQCvbpekyAIAAMgCAAAYAAAAAAAAAAAAAAAAAFQKAAB4bC93b3Jrc2hlZXRzL3NoZWV0MS54bWxQSwUGAAAAAAYABgCAAQAAUg0AAAAA"},"parents":{"headers":["account","name","phone","email","admission","relationship"],"data":"UEsDBBQAAAAAAAAAIQDCT3aAcAIAAHACAAATAAAAW0NvbnRlbnRfVHlwZXNdLnhtbDxUeXBlcyB4bWxucz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3BhY2thZ2UvMjAwNi9jb250ZW50LXR5cGVzIj48RGVmYXVsdCBFeHRlbnNpb249InJlbHMiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtcGFja2FnZS5yZWxhdGlvbnNoaXBzK3htbCIvPjxEZWZhdWx0IEV4dGVuc2lvbj0ieG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24veG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIveGwvd29ya2Jvb2sueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LnNwcmVhZHNoZWV0bWwuc2hlZXQubWFpbit4bWwiLz48T3ZlcnJpZGUgUGFydE5hbWU9Ii94bC93b3Jrc2hlZXRzL3NoZWV0MS54bWwiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtb2ZmaWNlZG9jdW1lbnQuc3ByZWFkc2hlZXRtbC53b3Jrc2hlZXQreG1sIi8+PE92ZXJyaWRlIFBhcnROYW1lPSIveGwvc3R5bGVzLnhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1vZmZpY2Vkb2N1bWVudC5zcHJlYWRzaGVldG1sLnN0eWxlcyt4bWwiLz48L1R5cGVzPlBLAwQUAAAAAAAAACEA/luGcvAAAADwAAAACwAAAF9yZWxzLy5yZWxzPFJlbGF0aW9uc2hpcHMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9wYWNrYWdlLzIwMDYvcmVsYXRpb25zaGlwcyI+PFJlbGF0aW9uc2hpcCBJZD0icklkMSIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9vZmZpY2VEb2N1bWVudCIgVGFyZ2V0PSJ4bC93b3JrYm9vay54bWwiLz48L1JlbGF0aW9uc2hpcHM+UEsDBBQAAAAAAAAAIQBNfpUn5QAAAOUAAAAPAAAAeGwvd29ya2Jvb2sueG1sPHdvcmtib29rIHhtbG5zPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvc3ByZWFkc2hlZXRtbC8yMDA2L21haW4iIHhtbG5zOnI9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMiPjxzaGVldHM+PHNoZWV0IG5hbWU9InBhcmVudHMiIHNoZWV0SWQ9IjEiIHI6aWQ9InJJZDEiLz48L3NoZWV0cz48L3dvcmtib29rPlBLAwQUAAAAAAAAACEAF3ZZeXABAABwAQAAGgAAAHhsL19yZWxzL3dvcmtib29rLnhtbC5yZWxzPFJlbGF0aW9uc2hpcHMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9wYWNrYWdlLzIwMDYvcmVsYXRpb25zaGlwcyI+PFJlbGF0aW9uc2hpcCBJZD0icklkMSIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy93b3Jrc2hlZXQiIFRhcmdldD0id29ya3NoZWV0cy9zaGVldDEueG1sIi8+PFJlbGF0aW9uc2hpcCBJZD0icklkMiIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9zdHlsZXMiIFRhcmdldD0ic3R5bGVzLnhtbCIvPjwvUmVsYXRpb25zaGlwcz5QSwMEFAAAAAAAAAAhAGtqVCC0AwAAtAMAAA0AAAB4bC9zdHlsZXMueG1sPHN0eWxlU2hlZXQgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9zcHJlYWRzaGVldG1sLzIwMDYvbWFpbiI+PGZvbnRzIGNvdW50PSIyIj48Zm9udD48c3ogdmFsPSIxMSIvPjxuYW1lIHZhbD0iQ2FsaWJyaSIvPjwvZm9udD48Zm9udD48Yi8+PGNvbG9yIHJnYj0iRkZGRkZGRkYiLz48c3ogdmFsPSIxMSIvPjxuYW1lIHZhbD0iQ2FsaWJyaSIvPjwvZm9udD48L2ZvbnRzPjxmaWxscyBjb3VudD0iMyI+PGZpbGw+PHBhdHRlcm5GaWxsIHBhdHRlcm5UeXBlPSJub25lIi8+PC9maWxsPjxmaWxsPjxwYXR0ZXJuRmlsbCBwYXR0ZXJuVHlwZT0iZ3JheTEyNSIvPjwvZmlsbD48ZmlsbD48cGF0dGVybkZpbGwgcGF0dGVyblR5cGU9InNvbGlkIj48ZmdDb2xvciByZ2I9IkZGMDA2QjQzIi8+PGJnQ29sb3IgaW5kZXhlZD0iNjQiLz48L3BhdHRlcm5GaWxsPjwvZmlsbD48L2ZpbGxzPjxib3JkZXJzIGNvdW50PSIxIj48Ym9yZGVyLz48L2JvcmRlcnM+PGNlbGxTdHlsZVhmcyBjb3VudD0iMSI+PHhmIG51bUZtdElkPSIwIiBmb250SWQ9IjAiIGZpbGxJZD0iMCIgYm9yZGVySWQ9IjAiLz48L2NlbGxTdHlsZVhmcz48Y2VsbFhmcyBjb3VudD0iMyI+PHhmIG51bUZtdElkPSIwIiBmb250SWQ9IjAiIGZpbGxJZD0iMCIgYm9yZGVySWQ9IjAiIHhmSWQ9IjAiLz48eGYgbnVtRm10SWQ9IjQ5IiBmb250SWQ9IjAiIGZpbGxJZD0iMCIgYm9yZGVySWQ9IjAiIHhmSWQ9IjAiIGFwcGx5TnVtYmVyRm9ybWF0PSIxIi8+PHhmIG51bUZtdElkPSI0OSIgZm9udElkPSIxIiBmaWxsSWQ9IjIiIGJvcmRlcklkPSIwIiB4ZklkPSIwIiBhcHBseUZvbnQ9IjEiIGFwcGx5RmlsbD0iMSIvPjwvY2VsbFhmcz48Y2VsbFN0eWxlcyBjb3VudD0iMSI+PGNlbGxTdHlsZSBuYW1lPSJOb3JtYWwiIHhmSWQ9IjAiIGJ1aWx0aW5JZD0iMCIvPjwvY2VsbFN0eWxlcz48L3N0eWxlU2hlZXQ+UEsDBBQAAAAAAAAAIQB6QILExQIAAMUCAAAYAAAAeGwvd29ya3NoZWV0cy9zaGVldDEueG1sPHdvcmtzaGVldCB4bWxucz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3NwcmVhZHNoZWV0bWwvMjAwNi9tYWluIj48c2hlZXRWaWV3cz48c2hlZXRWaWV3IHdvcmtib29rVmlld0lkPSIwIj48cGFuZSB5U3BsaXQ9IjEiIHRvcExlZnRDZWxsPSJBMiIgYWN0aXZlUGFuZT0iYm90dG9tTGVmdCIgc3RhdGU9ImZyb3plbiIvPjwvc2hlZXRWaWV3Pjwvc2hlZXRWaWV3cz48Y29scz48Y29sIG1pbj0iMSIgbWF4PSI2IiB3aWR0aD0iMjMiIGN1c3RvbVdpZHRoPSIxIiBzdHlsZT0iMSIvPjwvY29scz48c2hlZXREYXRhPjxyb3cgcj0iMSIgaHQ9IjIyIiBjdXN0b21IZWlnaHQ9IjEiPjxjIHI9IkExIiBzPSIyIiB0PSJpbmxpbmVTdHIiPjxpcz48dD5hY2NvdW50PC90PjwvaXM+PC9jPjxjIHI9IkIxIiBzPSIyIiB0PSJpbmxpbmVTdHIiPjxpcz48dD5uYW1lPC90PjwvaXM+PC9jPjxjIHI9IkMxIiBzPSIyIiB0PSJpbmxpbmVTdHIiPjxpcz48dD5waG9uZTwvdD48L2lzPjwvYz48YyByPSJEMSIgcz0iMiIgdD0iaW5saW5lU3RyIj48aXM+PHQ+ZW1haWw8L3Q+PC9pcz48L2M+PGMgcj0iRTEiIHM9IjIiIHQ9ImlubGluZVN0ciI+PGlzPjx0PmFkbWlzc2lvbjwvdD48L2lzPjwvYz48YyByPSJGMSIgcz0iMiIgdD0iaW5saW5lU3RyIj48aXM+PHQ+cmVsYXRpb25zaGlwPC90PjwvaXM+PC9jPjwvcm93Pjwvc2hlZXREYXRhPjwvd29ya3NoZWV0PlBLAQIUABQAAAAAAAAAIQDCT3aAcAIAAHACAAATAAAAAAAAAAAAAAAAAAAAAABbQ29udGVudF9UeXBlc10ueG1sUEsBAhQAFAAAAAAAAAAhAP5bhnLwAAAA8AAAAAsAAAAAAAAAAAAAAAAAoQIAAF9yZWxzLy5yZWxzUEsBAhQAFAAAAAAAAAAhAE1+lSflAAAA5QAAAA8AAAAAAAAAAAAAAAAAugMAAHhsL3dvcmtib29rLnhtbFBLAQIUABQAAAAAAAAAIQAXdll5cAEAAHABAAAaAAAAAAAAAAAAAAAAAMwEAAB4bC9fcmVscy93b3JrYm9vay54bWwucmVsc1BLAQIUABQAAAAAAAAAIQBralQgtAMAALQDAAANAAAAAAAAAAAAAAAAAHQGAAB4bC9zdHlsZXMueG1sUEsBAhQAFAAAAAAAAAAhAHpAgsTFAgAAxQIAABgAAAAAAAAAAAAAAAAAUwoAAHhsL3dvcmtzaGVldHMvc2hlZXQxLnhtbFBLBQYAAAAABgAGAIABAABODQAAAAA="}};
  let registerTimer,registerRequest=0;
  let regKind='',regView=null,regBusy=false,regEpoch=0,regBatch=null;
  let editingPupil=null,templateUrl='';
  function studentMode(student,details){
    editingPupil=student;
    el('regTitle').textContent=student?'Edit '+student.name:'Register student';
    el('regSave').textContent=student?'Save changes':'Save registration';
    el('regCancel').hidden=!student;
    el('regExcel').hidden=!!student;
    el('regClass').disabled=!!student&&!student.classId;
    if(student){
      const fields={regSurname:details.surname,regFirst:details.firstName,regMiddle:details.middleName,
        regAdmission:student.admission,regGender:(details.gender||'').toLowerCase().replace(/^./,c=>c.toUpperCase()),
        regBirth:details.birthDate,regJoined:details.admissionDate,regAddress:details.address,
        regClass:student.classId,regDept:student.department};
      for(const [id,value] of Object.entries(fields)) el(id).value=value||'';
      regDepartment();
      el('regAdd').open=true;
      el('regAdd').scrollIntoView?.({block:'start'});
      el('regSurname').focus();
    }
  }
  el('regCancel').onclick=()=>{
    studentMode(null);resetEntry();el('regClass').value=el('regDept').value='';
    regDepartment();el('regAdd').open=false;
    el('regStatus').textContent='Edit cancelled.';
  };
  const regValue=id=>el(id).value||'';
  const regName=(rows,id)=>rows.find(x=>x.id===id)?.name||'';
  const regOption=(id,list,label)=>periodChoices(id,[{id:'',name:label},...list],'');
  function regMessage(text){
    el('regStatus').textContent=text;
    el('regStatus').scrollIntoView?.({block:'nearest'});
  }
  function resetBatch(){
    regBatch=null;
    el('regReview').hidden=true;
    el('regLines').textContent='';
  }
  function resetEntry(){
    for(const id of ['regSurname','regFirst','regMiddle','regAdmission','regBirth','regGender','regJoined','regAddress',
      'regName','regEmail','regPhone','regRelationship','regNumber','regEmployment','dutyStart','dutyEnd']) el(id).value='';
  }
  function clearRegistry(){
    el('regStatus').removeAttribute('aria-busy');
    clearTimeout(registerTimer);registerRequest++;
    if(templateUrl) URL.revokeObjectURL(templateUrl);
    templateUrl='';
    studentMode(null);
    regEpoch++;
    regKind='';
    regView=null;
    regBusy=false;
    resetBatch();
    resetEntry();
    for(const id of ['regTeacherAccount','regParentAccount','regChild','regClass','regDept','dutyClass','dutyTeacher','dutySubject',
      'regList','dutyList','regStatus','regSession']) el(id).textContent='';
    el('regSearch').value=el('regFile').value='';
    for(const id of ['regAdd','regExcel','regDuties']) el(id).open=false;
    el('regControls').disabled=true;
    el('regReload').disabled=false;
  }
  function regIdentity(){
    el('regIdentity').hidden=regKind==='students'||!!regValue(regKind==='parents'?'regParentAccount':'regTeacherAccount');
    el('regPhoneLabel').hidden=regKind!=='parents';
    el('regRoleLabel').hidden=regKind!=='teachers';
  }
  function regDepartment(){
    el('regDept').disabled=regView.classes.find(c=>c.id===regValue('regClass'))?.section!=='Senior Secondary';
    if(el('regDept').disabled) el('regDept').value='';
  }
  function checkedLinks(id){
    return Array.from(el(id).querySelectorAll('input:checked'));
  }
  function linkPicker(id,title,items,empty){
    const box=el(id);
    box.replaceChildren();
    box.className='linkPicker';
    const heading=document.createElement('label'),search=document.createElement('input');
    search.type='search';
    search.placeholder=id==='regChild'?'Search name or admission number':'Search subjects';
    heading.append(title,search);
    const count=document.createElement('small'),list=document.createElement('div');
    count.setAttribute('aria-live','polite');
    box.append(heading,count,list);
    const labels=items.map(item=>{
      const row=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';
      input.value=item.id;
      input.disabled=!!item.linked;
      row.append(input,item.name+(item.linked?' · Already linked':''));
      list.append(row);
      return row;
    });
    function update(){
      const term=search.value.trim().toLowerCase();
      let matches=0;
      for(const row of labels){
        row.hidden=!row.textContent.toLowerCase().includes(term);
        if(!row.hidden) matches++;
      }
      count.textContent=!items.length?empty:checkedLinks(id).length+' selected · '+matches+' shown';
    }
    search.oninput=list.onchange=update;
    update();
  }
  function guardianChildren(){
    const parent=regView.parents.find(p=>p.user===regValue('regParentAccount'));
    const linked=new Set(parent?.links.map(l=>l.student)||[]);
    linkPicker('regChild','Children *',regView.students.map(s=>({
      id:s.admission,name:s.name+' · '+s.admission,linked:linked.has(s.id)
    })),'Register students first.');
  }
  function dutySubjects(){
    const cls=regValue('dutyClass');
    linkPicker('dutySubject','Subjects *',regView.subjects.filter(s=>s.classes.includes(cls)),cls?'No subjects allocated to this class.':'Choose a class first.');
  }
  function dutyOptions(){
    const subject=regValue('dutyType')==='subject';
    el('dutySubjectLabel').hidden=!subject;
    const list=regView.teachers.filter(t=>t.roles.includes(subject?'SUBJECT_TEACHER':'CLASS_TEACHER'));
    regOption('dutyTeacher',list.map(t=>({id:t.id,name:t.name+' · '+t.number})),'Choose teacher');
    dutySubjects();
  }
  function regNode(parent,tag,text){
    const node=document.createElement(tag);
    node.textContent=text;
    parent.appendChild(node);
    return node;
  }
  function regButton(parent,label,action){
    const button=regNode(parent,'button',label);
    button.type='button';
    button.onclick=action;
  }
  function renderDuties(){
    const list=el('dutyList');
    list.textContent='';
    if(regKind!=='teachers') return;
    for(const a of regView.assignments){
      const card=regNode(list,'article','');
      const title=regName(regView.classes,a.classId)+' · '+(a.subject?regName(regView.subjects,a.subject)||a.subject:'Class teacher');
      regNode(card,'strong',title);
      regNode(card,'p',regName(regView.teachers,a.teacher));
      regNode(card,'p',(a.start||'Session start')+' – '+(a.end||'Session end'));
      const label=regNode(card,'label','Last day');
      const input=regNode(label,'input','');
      input.type='date';input.value=a.end;
      regButton(card,'Set last day',()=>{
        if(!input.value) return regMessage('Choose the final date of this assignment.');
        if(window.confirm('End '+title+' after '+input.value+'?')) return registryRequest({action:'end',id:a.id,end:input.value});
      });
    }
  }
  function renderRegister(limit=25){
    if(!Number.isInteger(limit)) limit=25;
    const list=el('regList'),query=regValue('regSearch').toLowerCase().trim(),v=regView;
    list.textContent='';
    let count=0;
    for(const r of v[regKind]){
      const details=regKind==='students'?[r.admission,regName(v.classes,r.classId)||'No current enrolment',regName(v.departments,r.department),r.user]:
        regKind==='teachers'?[r.number,r.user,...r.roles.map(accountLabel)]:[r.user];
      if(!v.page&&![r.name,...details].join(' ').toLowerCase().includes(query)) continue;
      count++;
      if(count>limit) continue;
      const card=regNode(list,'article','');
      regNode(card,'strong',r.name);
      regNode(card,'p',details.filter(Boolean).join(' · '));
      if(regKind==='students') regButton(card,'Edit student',()=>{
        if(regBusy||editingPupil&&!window.confirm('Discard current changes and load this student?')) return;
        return registryRequest({action:'studentDetails',id:r.id});
      });
      if(regKind==='parents'){
        if(!r.links.length) regNode(card,'small','No linked children');
        for(const link of r.links){
          const child=v.students.find(s=>s.id===link.student);
          const title=(child?child.name+' · '+child.admission:'Inactive student')+' · '+link.relationship;
          regNode(card,'p',title);
          regButton(card,'Unlink child',()=>{
            if(window.confirm('Remove '+r.name+'’s access to '+title+'?')) return registryRequest({action:'unlink',id:link.id});
          });
        }
      }
    }
    if(v.page){
      const {total,limit,page}=v.page;
      if(total){
        regNode(list,'p',(page*limit+1)+'–'+(page*limit+count)+' of '+total);
        if(page) regButton(list,'Previous',()=>getRegisterPage(page-1));
        if((page+1)*limit<total) regButton(list,'Next',()=>getRegisterPage(page+1));
      }
    }
    if(count>limit) regButton(list,'Show more ('+limit+' of '+count+')',()=>renderRegister(limit+25));
    if(!count) list.textContent=query?'No matching records.':'No registrations yet.';
  }
  function populateRegistry(){
    const v=regView;
    if(regKind==='students'){
      studentMode(null);
      if(templateUrl) URL.revokeObjectURL(templateUrl);
      templateUrl=URL.createObjectURL(studentWorkbook(v));
      el('regTemplate').href=templateUrl;
    }
    el('regSession').textContent=v.year?'Current session · '+v.year:'Choose a current session in Settings for enrolments and assignments.';
    regOption('regClass',v.classes,'Choose class');
    regOption('regDept',v.departments,'No department');
    regOption('regTeacherAccount',v.staff.filter(u=>!v.teachers.some(t=>t.user===u.id))
      .map(u=>({id:u.id,name:u.name+' · '+u.id})),'Create a new account');
    regOption('regParentAccount',v.parents.map(p=>({id:p.user,name:p.name+' · '+p.user})),'Register a new guardian');
    if(regKind==='parents') guardianChildren();
    regOption('dutyClass',v.classes,'Choose class');
    regIdentity();regDepartment();dutyOptions();renderDuties();renderRegister();
  }
  async function registryRequest(change,preview=null,opening=false){
    if(!token||pending||regBusy||!regKind) return;
    const epoch=++regEpoch;
    regBusy=el('regControls').disabled=el('regReload').disabled=true;
    el('regStatus').textContent=change?.preview?'Checking rows…':change?'Saving…':'Loading register…';
    try{
      const payload=change?{...change,kind:regKind,version:regView.version}:null;
      clearTimeout(registerTimer);registerRequest++;
      const query={kind:regKind,page:0,search:''};
        if(preview){
          regView=preview;
          renderRegister();
          el('regStatus').textContent='Showing recent students while checking for changes…';
          query.version=preview.version;
          query.tags=preview.tags;
        }else if(!change) el('regStatus').setAttribute('aria-busy','true');
        const previousRevision=revision;
        if(change) query.includeSummary=true;
        const started=performance.now();
        const load=()=>portalCall('ownerRegistry',token,payload,query);
        
        const generation=writeGeneration;
        const reply=opening?await firstVisit(query.kind,load):await load();
        if(!opening&&!change)rememberRegister(query.kind,reply,generation);
      if(epoch!==regEpoch) return;
      if(reply?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!reply?.ok){
        resetBatch();
        return regMessage(reply?.error==='CONFLICT'?'Records changed. Reload before continuing.':
          reply?.message||'Could not confirm records. Reload and check before retrying.');
      }
      if(change?.action==='studentDetails'){
        resetBatch();
        studentMode(regView.students.find(s=>s.id===change.id),reply.details);
        el('regStatus').textContent='Editing student details.';
        return;
      }
      if(change?.preview){
        regBatch=change.rows;
        el('regLines').textContent=reply.summary.join('\n');
        el('regCommit').textContent='Import '+regBatch.length+' reviewed rows';
        el('regReview').hidden=false;
        return regMessage('Review the records before importing. No data saved yet.');
      }
      regView=reply.view;
      resetBatch();
      resetEntry();
      el('regFile').value=el('regSearch').value='';
      populateRegistry();
      if(change?.action==='editStudent') el('regAdd').open=false;
      if(change){
        const msg=change.bulk?reply.summary.length+' rows imported.':reply.summary.length>1?reply.summary.length+(change.action==='assign'?' subjects assigned.':' children linked.'):reply.summary[0]+' saved.';
        regMessage(msg+(reply.auditWarning?' Log unavailable.':'')+
          (change.action==='register'?' Issue any new codes under Accounts.':''));
        if(reply.dashboard && previousRevision===revision){
            revision++;
            el('refresh').disabled=false;
            renderSummary(reply.dashboard);
          }else refresh();
        }else el('regStatus').textContent=(regView.page?.total??regView[regKind].length)+' registered';
    }catch{
      if(epoch===regEpoch) regMessage('Could not confirm records. Reload and check before retrying.');
    }finally{
      if(epoch===regEpoch){
        el('regStatus').removeAttribute('aria-busy');
          if(preview && regView===preview){
            regView=null;
            el('regList').textContent='';
          }
          regBusy=el('regReload').disabled=false;
        el('regControls').disabled=!regView;
      }
    }
  }
  function openRegistry(kind){
    clearRegistry();
    const visible=['teachers','students','parents'].includes(kind);
    el('registryPanel').hidden=!visible;
    if(!visible) return;
    regKind=kind;
    el('regStudents').hidden=kind!=='students';
    el('regTeachers').hidden=el('regDuties').hidden=kind!=='teachers';
    el('regParents').hidden=kind!=='parents';
    el('regTitle').textContent={teachers:'Register teacher',students:'Register student',parents:'Register guardian or link a child'}[kind];
    el('regHint').textContent={
      students:'Row 2 is an example and will be skipped. Start in row 3. Surname, first name and class are required. Use the gender, class and department dropdowns. Department is for senior secondary only. Leave admission blank for automatic numbering.',
      teachers:'Leave staffNumber blank for automatic numbering. Enter either an account ID or a name and role (Class Teacher or Subject Teacher).',
      parents:'Enter admission and relationship plus the guardian’s existing account ID or new name and phone. Repeat matching new guardian details for siblings.'
    }[kind];
    if(kind==='students') el('regTemplate').removeAttribute('href');
    else el('regTemplate').href='data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,'+regTemplates[kind].data;
    el('regTemplate').download='Shining-Light-'+kind+'.xlsx';
    return registryRequest(null,kind==='students'?recentStudents():null,true);
  }
  el('regReload').onclick=()=>{
    if(editingPupil&&!window.confirm('Discard student changes and reload?'))return;
    forgetRegister(regKind);
    return registryRequest(null);
  };
  async function getRegisterPage(page){
    if(regBusy||!regView?.page) return;
    const id=++registerRequest;
    el('regStatus').textContent='Searching…';
    try{
      const result=await portalCall('ownerRegistry',token,null,{kind:regKind,page,search:regValue('regSearch').slice(0,150)});
      if(id!==registerRequest) return;
      if(result.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!result.ok||result.view.version!==regView.version){
        forgetRegister(regKind);
        return regMessage('Register changed. Reload before continuing.');
      }
      regView.students=result.view.students;regView.page=result.view.page;
      el('regStatus').textContent=result.view.page.total+' matching records';
      renderRegister();
    }catch{if(id===registerRequest) regMessage('Search unavailable. Please retry.')}
  }
  el('regSearch').oninput=()=>{
    if(!regView?.page) return renderRegister();
    clearTimeout(registerTimer);registerRequest++;
    registerTimer=setTimeout(()=>getRegisterPage(0),350);
  };
  el('regClass').onchange=regDepartment;
  el('regTeacherAccount').onchange=regIdentity;
  el('regParentAccount').onchange=()=>{regIdentity();guardianChildren()};
  el('dutyTeacher').onchange=dutySubjects;
  el('dutyType').onchange=dutyOptions;
  el('dutyClass').onchange=dutySubjects;
  el('regSave').onclick=()=>{
    const v=regValue;
    const account=v(regKind==='teachers'?'regTeacherAccount':'regParentAccount');
    const identity=account?{account}:{name:v('regName'),email:v('regEmail')};
    const item=regKind==='students'?{
      surname:v('regSurname'),firstName:v('regFirst'),middleName:v('regMiddle'),className:v('regClass'),
      department:v('regDept'),admission:v('regAdmission'),gender:v('regGender'),birthDate:v('regBirth'),
      admissionDate:v('regJoined'),address:v('regAddress')
    }:regKind==='teachers'?{...identity,staffNumber:v('regNumber'),employmentDate:v('regEmployment'),role:account?'':v('regRole')}:
      {...identity,phone:account?'':v('regPhone'),relationship:v('regRelationship')};
    const label=id=>el(id).selectedOptions?.[0]?.textContent||v(id);
    if(editingPupil){
      const from=regView.classes.find(c=>c.id===editingPupil.classId);
      const to=regView.classes.find(c=>c.id===item.className);
      const warning=from?.section==='Senior Secondary'&&to&&to.section!=='Senior Secondary'?
        ' Moving out of senior secondary disables the individual access code.':'';
      if(window.confirm('Save changes to '+editingPupil.name+' ('+editingPupil.admission+')?'+warning))
        return registryRequest({action:'editStudent',id:editingPupil.id,item});
      return;
    }
    const children=checkedLinks('regChild');
    if(regKind==='parents'&&!children.length) return regMessage('Select at least one child.');
    const rows=regKind==='parents'?children.map(c=>({...item,admission:c.value})):[item];
    const message=regKind==='parents'?'Link '+(account?label('regParentAccount'):item.name)+' to '+children.map(c=>c.parentNode.textContent).join(', ')+' as '+item.relationship+'?':
      regKind==='students'?'Register '+item.firstName+' '+item.surname+' in '+label('regClass')+'?':
      'Register '+(account?label('regTeacherAccount'):item.name)+(item.staffNumber.trim()?' with staff number '+item.staffNumber.trim():' and generate a staff number')+'?';
    if(window.confirm(message)) return registryRequest({action:'register',rows});
  };
  el('dutySave').onclick=()=>{
    const subject=regValue('dutyType')==='subject';
    const picks=checkedLinks('dutySubject');
    if(subject&&!picks.length) return regMessage('Select a subject allocated to this class.');
    if(window.confirm('Assign '+(subject?picks.map(c=>c.parentNode.textContent).join(', '):'class teacher')+' to '+el('dutyTeacher').selectedOptions[0].textContent+' for '+el('dutyClass').selectedOptions[0].textContent+' in '+regView.year+'?')) return registryRequest({action:'assign',
      teacher:regValue('dutyTeacher'),classId:regValue('dutyClass'),subject:subject?(picks.length===1?picks[0].value:picks.map(c=>c.value)):'',
      start:regValue('dutyStart'),end:regValue('dutyEnd')});
  };
  el('regFile').onchange=resetBatch;
  el('regPreview').onclick=async()=>{
    const file=el('regFile').files[0],epoch=regEpoch;
    resetBatch();
    try{
      const rows=await readRegistrationFile(file,regTemplates[regKind].headers);
      if(epoch===regEpoch&&el('regFile').files[0]===file) return registryRequest({action:'register',preview:true,bulk:true,rows});
    }catch(error){
      if(epoch===regEpoch) regMessage('Excel import failed. '+error.message);
    }
  };
  el('regCommit').onclick=()=>{
    if(regBatch&&window.confirm('Import '+regBatch.length+' records into the school register?'))
      return registryRequest({action:'register',rows:regBatch,bulk:true});
  };
